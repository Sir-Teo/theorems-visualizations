// Data for AERO 8.7 and 8.10.
// Robert H. Goddard, A Method of Reaching Extreme Altitudes (Smithsonian Miscellaneous Collections 71, no. 2, 1919), Tables I, II, IV, V and VII, copied from page images of
// the reprint in NASA SP-4407, Exploring the Unknown, vol. I (1995), pp. 93-119. The 1919 text is in the public domain (Smithsonian Libraries, archive.org/details/methodreachinge00Godd).
// Dawn: NTRS 20210008613 (abstract) and science.nasa.gov; SMART-1: esa.int, "Ion engine gets SMART-1 to the Moon" (31 August 2006). Bare published numbers.

/** Climbs of Table VII: [upper end of the last interval (ft), greatest height (ft), acceleration above 125,000 ft (ft/s²; 0: no such leg), starting mass in lb per lb left for 7000, 3500 and 960 ft/s]. */
export const CLIMBS = [[125000, 184100, 0, 3.665, 12.61, 2030], [200000, 377500, 50, 5.14, 24.36, 22600], [200000, 610000, 150, 6.4, 38.1, 109600], [500000, 1228000, 50, 9.875, 89.6, 2.66e6], [500000, 2310000, 150, 12.33, 267.7, 1.318e8]];
/** Table V, the starred rows up to 125,000 ft: [upper end of the interval (ft), speed there (ft/s), time (s), R/(a+g), starting mass of the interval]. */
export const STARRED = [[5000, 1000, 10, 0.219, 1.252], [15000, 1200, 9.1, 2.24, 1.237], [25000, 1400, 7.7, 2.37, 1.222], [45000, 1600, 13.33, 2.17, 1.297], [85000, 1800, 23.7, 0.951, 1.2845], [125000, 2000, 21.1, 0.2175, 1.162]];
/** Table V above 125,000 ft: [upper end (ft), acceleration (ft/s²), interval mass]. */
export const UPPER = [[200000, 150, 1.7442], [200000, 50, 1.4007], [500000, 150, 2.6524], [500000, 50, 1.9211]];
/** Table IV: [lower end, upper end (ft), mean density as a share of that at sea level]. */
export const DENSITY = [[0, 5000, 0.928], [5000, 15000, 0.73], [15000, 25000, 0.52], [25000, 45000, 0.278], [45000, 85000, 0.08], [85000, 125000, 0.015], [125000, 200000, 0.0026]];
/** Table V, column P: [speed at the start and at the end of an interval (ft/s), mean resistance at sea-level density (poundals per square inch)]. */
export const PUSHBACK = [[0, 500, 7.36], [0, 800, 20], [0, 1000, 31.25], [0, 1500, 104.6], [0, 2000, 202.5], [1000, 1200, 166.6], [1200, 1400, 262.8], [1400, 1600, 372], [1600, 1800, 480], [1800, 2000, 603], [2000, 5160, 1878], [2000, 3393, 1122]];
/** Table II: [experiment, nozzle, powder, speed of the jet (ft/s), efficiency (%), 1 for the six shots alike in chamber, powder and size of charge (two short, three medium, one long)]. */
export const SHOTS = [[1, 'medium', 'D', 5843, 39.01, 1], [2, 'medium', 'D', 5703, 37.16, 1], [3, 'medium', 'D', 6257, 44.73, 0], [4, 'medium', 'I', 6484, 37.13, 0], [5, 'medium', 'I', 6832, 41.88, 0], [6, 'short', 'D', 5203, 30.93, 1], [7, 'short', 'I', 5793, 30.12, 0], [8, 'short', 'D', 5336, 32.54, 1], [9, 'long', 'I', 6709, 40.39, 0], [10, 'long', 'D', 6018, 41.38, 0], [11, 'long', 'D', 5592, 35.74, 1], [12, 'medium', 'I', 6069, 33.05, 0], [13, 'long', 'I', 6177, 34.24, 0], [14, 'medium', 'D', 5279, 31.38, 1], [29, 'medium', 'I', 6460, 37.44, 0], [44, 'medium', 'I', 6981, 43.73, 0], [46, 'medium', 'I', 7064, 44.78, 0], [51, 'large', 'D', 7515, 64.53, 0], [52, 'large', 'I', 7987, 57.25, 0]];
/** Table I, means: [name, speed (ft/s), efficiency (%)]. */
export const ORDINARY = [['common rocket', 957.6, 1.86], ['ship rocket', 1029.25, 2.21]];

/** Two flown spirals: masses in kg, speed gained in m/s, hours of thrust, and the propellant those hours belong to. */
export const FLOWN = {
  dawn: { name: 'Dawn', start: 1218, used: 416, dv: 11500, hours: 51250, over: 416, full: [0.091, 3.25e-6] },
  smart: { name: 'SMART-1', start: 367, used: 74, dv: 3500, hours: 5000, over: 82 },
};
