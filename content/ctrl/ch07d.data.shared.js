// Data for Control Theory 7.17 and 7.18. Facts read from two journal papers; no figure is reproduced.

/**
 * Loop gain of the feedback amplifier tested by Peterson, Kreer & Ware (Bell System Technical Journal 13, 1934, Fig. 10, p. 695),
 * read by us from the scan https://archive.org/details/bstj13-4-680 : [angle in degrees as printed, loop gain in dB, frequency in kc or 0].
 * Points with a frequency are labelled in the figure; the others lie on the drawn curve between them. Reading error: about 1 to 2 dB
 * and a few degrees; above 60 dB up to 3 dB more, because the outermost ring is printed closer than the others.
 * The dashed ends of the printed curve carry no measured points; they are kept apart (LOW_END, HIGH_END).
 */
export const FIG10 = [
  [26.8, 30.7, 4], [8, 28.9, 0], [0, 28.9, 0], [-7, 29.1, 0], [-20, 31.3, 0], [-29.8, 38.6, 5], [-25.9, 47.3, 6], [-12.6, 53, 7], [-4, 58.5, 0], [0, 59.8, 0], [5, 60.2, 0], [17.3, 62.5, 9], [32.8, 65.2, 10],
  [81.2, 68.3, 11], [95, 68.6, 0], [115, 70.3, 0], [135, 73.3, 0], [145, 75.5, 0], [155, 77.1, 0], [165, 78.7, 0], [175, 80, 0], [185, 81.3, 0], [195, 82, 0], [205, 82.4, 0], [215, 81.3, 0], [225, 79.2, 0], [235, 75, 0], [245, 69.9, 0], [255, 64.5, 0], [265, 59.5, 0], [275, 55.1, 0],
  [289, 51.2, 75], [295, 50.1, 0], [306.9, 48.4, 100], [310.7, 47, 0], [309.5, 44.9, 0], [301.8, 43.7, 0], [297.9, 43.2, 0], [297, 41.5, 0], [302.1, 41.1, 0], [310.3, 41.6, 0], [315, 40.4, 0], [321.2, 36.3, 300], [332.3, 29.6, 0], [340, 25.5, 0], [350, 21.7, 0], [360, 19.4, 0], [362.6, 18.6, 1200],
];
/** Dashed in the figure, below 4 kc and above 1200 kc: completed by the authors by hand, not measured. */
export const LOW_END = [[124, 0], [124, 11], [83, 21], [47, 28.5], [26.8, 30.7]];
export const HIGH_END = [[362.6, 18.6], [391, 13.7], [418, 7.9], [436, 0]];

/** Bode 1940: the two worked designs (Fig. 16 and the coaxial repeater of pp. 449–454). Angles as printed: share of 180 degrees. */
export const DESIGNS = {
  fig16: { n: 3, Am: 43, x: 9, y: 30, printed: 29 },
  coax: { n: 3, Am: 48, x: 15, y: 36, printed: 28 },
};
