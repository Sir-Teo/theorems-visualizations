// Data for MAT 7.5 to 7.8. Every row names its source; readings from printed figures carry their reading error.

/** Compositions in weight per cent, G = ASTM grain size number of the austenite. */
export const STEELS = {
  // Collins, Piemonte, Taylor, Fellowes & Pickering 2023, Metals 13:1168 (CC BY 4.0), Table 1, Figs 6 and 9
  en8: { name: 'EN8', C: 0.44, Si: 0.2, Mn: 0.77, Ni: 0.07, Cr: 0.14, Mo: 0.02, G: 11 },
  ncm: { name: 'SA-540', C: 0.4, Si: 0.26, Mn: 0.75, Ni: 1.81, Cr: 0.86, Mo: 0.32, G: 6.7 },
  // Digges, Irish & Carwile 1948, NBS Research Paper RP1938: steel C15, no boron, grain size 8 (Fig. 20 C)
  mn: { name: 'manganese steel', C: 0.43, Si: 0.31, Mn: 1.58, Ni: 0, Cr: 0, Mo: 0, G: 8 },
  // an ordinary eutectoid steel; Mn, Si and grain size are our choice
  eut: { name: 'eutectoid steel', C: 0.8, Si: 0.2, Mn: 0.6, Ni: 0, Cr: 0, Mo: 0, G: 7 },
};

/** Collins and others 2023: temperature (°C) at which each structure starts on steady cooling, read by us from Figs 6 and 9 (about ±3 °C); hardness HV and its bar from Figs 8 and 11 (about ±2 HV). */
export const RATES = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];
export const CCT = {
  en8: {
    F: [729, 736, 727, 719, 712, 695, 690, 684, 654], P: [687, 696, 687, 678, 634, 637, 651, 639, 581], B: [], M: [null, null, null, null, null, null, null, null, 334],
    HV: [188, 191, 195, 198, 221, 228, 237, 247, 328], bar: [2, 5, 2, 6, 5, 4, 8, 8, 12],
  },
  ncm: {
    F: [], P: [], B: [463, 481, 461, null, null, null, null, null, null], M: [250, 261, 277, 290, 295, 296, 295, 307, 303],
    HV: [377, 430, 555, 601, 644, 659, 672, 678, 683], bar: [34, 78, 86, 58, 21, 12, 11, 10, 10],
  },
};

/** NBS RP1938, Fig. 20 C, read by us (about ±0.5 HRC): Rockwell C against the distance from the quenched end in sixteenths of an inch. */
export const JOMINY = {
  plain: [[1, 57.5], [2, 56.5], [3, 54.4], [4, 51.2], [5, 45.1], [6, 39], [7, 34.4], [8, 31.6], [9, 29.4], [10, 27.6], [12, 26.1], [14, 25.1], [16, 24.9], [20, 24.3], [24, 23.1], [28, 22.1], [32, 21.3], [36, 20.6], [40, 19.5]],
  boron: [[1, 57.5], [2, 56.4], [4, 55.9], [6, 55.3], [8, 55.1], [10, 54.4], [12, 52.5], [14, 48.7], [16, 42.9], [18, 36.4], [20, 31.9], [22, 28.4], [24, 26.7], [28, 26.4], [32, 25.1], [36, 23.5], [40, 21.9]],
};
/** NBS Monograph 88, Fig. 21 (after Boegehold & Weinman 1944): cooling rate at 1300 °F, in °F/s, at a distance in sixteenths of an inch. */
export const BAR_RATES = [[1, 490], [2, 310], [3, 195], [4, 125], [6, 55], [8, 32], [12, 16], [16, 10.2], [20, 7], [24, 4.8], [28, 3.9], [32, 3.4], [36, 3.2], [40, 3.1]];
/** Standard conversion for steel (as in ASTM E140), Rockwell C and Vickers. */
export const HRC_HV = [[20, 238], [25, 266], [30, 302], [35, 345], [40, 392], [45, 446], [50, 513], [55, 595], [60, 697], [65, 832]];

/** NBS Monograph 88, p. 7 (text), 0.80% C: [°C, start, end] in seconds, "about". */
export const PUBLISHED = [[704.4, 900, 18000], [648.9, 5, 30], [565.6, 1, 5]];
/** NBS Monograph 88, Fig. 10 (Digges 1940), high-purity iron–carbon alloys: % C and martensite start in °C, points read by us along the printed curve (about ±4 °C). */
export const DIGGES = [[0.1, 519], [0.2, 483], [0.4, 412], [0.6, 339], [0.8, 266], [1, 206], [1.2, 171], [1.345, 151]];

/** Tempered 4340: °C, hours, mean HV, standard deviation. Zenodo record 23215479 (CC BY 4.0). */
export const TEMPER = [[300, 1, 479, 8.1], [300, 4.9, 467.8, 4.6], [300, 24, 462.6, 4.6], [330, 1, 446.4, 5], [330, 4.9, 445.4, 4.3], [330, 4.9, 439.4, 3.8], [330, 4.9, 443.6, 0.9], [330, 24, 433.4, 2.6], [360, 1, 437.2, 9.8], [360, 4.9, 431, 3.2], [360, 24, 426.2, 5.6]];
/** Judge and others 2018, Sci. Rep. 8:445 (CC BY 4.0), Fig. 1b, 4340: °C, tensile strength GPa, Charpy energy J; read from the figure (about 0.01 GPa and 0.2 J). */
export const JUDGE = {
  hour: [[200, 2.226, 27.1], [250, 2.03, 25.8], [300, 1.892, 23.05], [350, 1.793, 24.4], [400, 1.668, 25.1]],
  second: [[305, 2.224, 27.8], [366, 1.966, 29.9], [427, 1.806, 30.5], [489, 1.65, 35.9], [550, 1.526, 43.4]],
};
