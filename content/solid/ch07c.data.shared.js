// Data for SOLID 7.9–7.11. Every row says where it comes from.

/** Ten aluminium bars, free at both ends, 30.48 cm long, 7.62 cm wide: [thickness in inches, measured lowest tone Hz].
 *  Measured numbers cited as facts from B. E. Anderson, Proc. Mtgs. Acoust. 29, 025004 (2018 copyright ASA), Table 1.
 *  The inch sizes are the exact ones: the source prints 1.25 cm beside 1/2 inch (1.27 cm), but its computed tones follow the inches. */
export const BARS = [[1 / 8, 183], [1 / 4, 355], [3 / 8, 528], [1 / 2, 728], [5 / 8, 913], [3 / 4, 1100], [1, 1428], [1.5, 2091], [2, 2666], [3, 3731]];
export const BAR = { length: 0.3048, E: 71e9, rho: 2700 }; // E and density assumed by Anderson, not measured

/** Two tuning forks: [fundamental Hz, clang Hz], cited from D. A. Russell, Acoustics Today, summer 2020. */
export const FORKS = [[430, 2612], [432, 2605]];

/** Our own runs of the 2005 model (ch07c.model.shared.js, phaseCrowd): damping as printed, Runge–Kutta step 0.05 s, still bridge at the start,
 *  random phases, seeds 1–24, 600 s, mean of the last 100 s. [people, amplitudes in 0.1 mm, order parameter in %]. */
export const RUNS = [
  [50, [7, 20, 6, 8, 12, 6, 11, 9, 10, 8, 16, 6, 7, 8, 5, 8, 10, 9, 6, 16, 18, 14, 9, 16], [11, 15, 11, 13, 13, 12, 13, 12, 12, 12, 13, 11, 12, 13, 13, 13, 13, 13, 13, 15, 14, 14, 13, 13]],
  [80, [24, 31, 16, 6, 12, 10, 19, 13, 23, 13, 40, 7, 10, 30, 8, 12, 15, 14, 13, 30, 47, 17, 11, 25], [12, 11, 9, 10, 10, 9, 12, 10, 10, 10, 13, 9, 10, 13, 11, 11, 10, 11, 11, 14, 16, 11, 11, 12]],
  [110, [36, 103, 33, 13, 12, 15, 23, 11, 25, 14, 108, 11, 14, 40, 8, 15, 39, 21, 30, 59, 69, 56, 17, 22], [11, 23, 11, 9, 7, 9, 9, 9, 8, 8, 25, 7, 9, 11, 9, 9, 13, 10, 11, 15, 16, 13, 10, 9]],
  [130, [35, 220, 37, 20, 44, 24, 28, 20, 180, 45, 176, 15, 23, 48, 9, 32, 43, 19, 26, 69, 131, 68, 12, 37], [10, 41, 10, 10, 10, 9, 8, 8, 34, 10, 35, 8, 9, 11, 9, 10, 11, 9, 9, 14, 24, 13, 8, 9]],
  [140, [41, 277, 62, 20, 69, 32, 35, 16, 104, 106, 366, 17, 31, 65, 11, 26, 136, 31, 25, 68, 144, 73, 16, 42], [10, 47, 13, 9, 13, 9, 9, 8, 20, 20, 63, 8, 9, 12, 9, 9, 25, 9, 8, 14, 25, 15, 8, 9]],
  [150, [37, 374, 79, 22, 103, 51, 36, 48, 372, 166, 436, 20, 44, 74, 12, 37, 226, 33, 32, 268, 296, 69, 19, 55], [9, 60, 14, 9, 17, 11, 8, 10, 59, 30, 69, 8, 9, 13, 8, 9, 36, 8, 8, 44, 48, 12, 8, 11]],
  [160, [39, 444, 230, 23, 101, 83, 56, 156, 463, 469, 481, 33, 62, 90, 9, 87, 310, 32, 49, 320, 401, 70, 12, 69], [8, 66, 38, 8, 15, 14, 10, 25, 69, 71, 72, 8, 12, 14, 8, 14, 47, 9, 9, 49, 60, 11, 6, 12]],
  [170, [45, 512, 486, 23, 113, 172, 53, 438, 518, 536, 545, 24, 83, 227, 10, 103, 418, 38, 101, 454, 451, 473, 12, 172], [9, 72, 68, 8, 17, 27, 9, 64, 73, 75, 77, 7, 13, 32, 7, 16, 59, 9, 14, 64, 63, 66, 7, 26]],
  [180, [56, 578, 554, 36, 457, 312, 202, 582, 571, 593, 582, 24, 419, 492, 16, 217, 513, 52, 140, 531, 528, 553, 16, 440], [9, 77, 73, 8, 61, 44, 30, 77, 76, 78, 77, 7, 62, 65, 8, 30, 68, 9, 19, 70, 70, 73, 7, 60]],
  [200, [57, 710, 692, 600, 618, 594, 554, 705, 710, 691, 698, 39, 710, 660, 14, 575, 649, 382, 592, 663, 672, 679, 16, 648], [8, 85, 82, 72, 74, 71, 67, 84, 85, 82, 83, 8, 85, 79, 7, 69, 77, 50, 72, 79, 80, 81, 6, 77]],
  [225, [487, 844, 837, 757, 782, 766, 784, 842, 847, 826, 823, 795, 849, 807, 31, 752, 813, 776, 815, 799, 823, 824, 39, 794], [59, 89, 89, 80, 83, 81, 83, 89, 90, 87, 87, 84, 90, 85, 7, 80, 86, 82, 86, 84, 87, 87, 7, 84]],
  [250, [909, 969, 950, 920, 922, 926, 939, 952, 968, 957, 938, 939, 965, 933, 937, 920, 952, 933, 937, 932, 956, 948, 938, 923], [87, 92, 90, 88, 88, 88, 89, 91, 92, 91, 89, 89, 92, 89, 89, 88, 91, 89, 89, 89, 91, 90, 90, 88]],
];

/** Table 1 of Belykh and coauthors, Nat. Commun. 12, 7223 (2021), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
 *  Changes: names and notes shortened and reworded, "sync" sorted into four groups by us, accelerations and displacements split out.
 *  f: lateral frequencies Hz; a: [least, greatest] peak acceleration m/s²; d: displacement amplitude mm. reported: the table's "Year reported", when the sway was reported, not when the bridge was built.
 *  London's d is not in the table; it is Newland's (2003, p. 9). */
export const BRIDGES = [
  { s: 'Erlach', place: 'Germany', reported: 1972, len: '110 m', f: [1.12], sync: 'none', note: 'strong response to 300–400 people crossing', ev: 'none reported' },
  { s: 'Toda Park', place: 'Japan', reported: 1993, len: '179 m', f: [0.9], sync: 'part', note: 'up to 2000 people, over 10 mm', ev: 'at most 20% in step, estimated from video' },
  { s: 'L.-S.-Senghor', place: 'Paris', reported: 1999, len: '140 m', f: [0.81], sync: 'none', note: 'exponential growth once past 0.1–0.15 m/s²', ev: 'none reported' },
  { s: 'Millennium', place: 'London', reported: 2000, len: '325 m', f: [0.5, 0.8, 1.0], sync: 'part', a: [1.86, 2.45], d: [50, 75], from: 'Newland 2003', note: '1.3–1.5 people per m²; walkers in turn tuned and detuned pace', ev: 'no direct evidence, but sideways force tied to the motion' },
  { s: 'Lardal', place: 'Norway', reported: 2001, len: '91 m', f: [0.83], sync: 'none', note: 'over 1 m/s² with 40 people', ev: 'none; the sway limited itself' },
  { s: 'Maple Valley', place: 'Japan', reported: 2002, len: '440 m', f: [0.88, 1.02], sync: 'part', a: [1.35, 1.35], d: [45, 45], note: '0.7–1.3 people per m²', ev: 'frequencies agreed, some walkers tuned and some not' },
  { s: 'Geneva Airport', place: 'Switzerland', reported: 2002, len: '94.5 m', f: [1.0], sync: 'none', note: 'people leaving fast, all one way', ev: 'none reported' },
  { s: 'Changi', place: 'Singapore', reported: 2002, len: '140 m', f: [0.9], sync: 'none', a: [0.17, 0.17], d: [55, 55], note: 'the two printed sizes do not fit each other', ev: 'none reported' },
  { s: 'Clifton', place: 'Bristol', reported: 2003, len: '214 m', f: [0.53, 0.77], sync: 'none', a: [0.2, 0.2], d: [11, 11], note: '1.1 people per m²; two modes at once', ev: 'evidence of a lack of synchrony' },
  { s: 'Pedro e Inês', place: 'Portugal', reported: 2006, len: '275 m', f: [0.91], sync: 'none', a: [1.2, 1.2], d: [40, 40], note: '0.2 m/s² with 73 people, 1.2 with 145', ev: 'none reported' },
  { s: 'S. de Beauvoir', place: 'Paris', reported: 2006, len: '304 m', f: [0.56, 1.12], sync: 'test', note: '60 mm for 60 people told to keep step', ev: 'only in tests with imposed synchrony' },
  { s: 'Cragside', place: 'England', reported: 2006, len: '69 m', f: [2.8], sync: 'test', note: '9 people walking on purpose at 110 steps a minute', ev: 'only in tests with intended synchrony' },
  { s: 'Weil-am-Rhein', place: 'Switzerland', reported: 2007, len: '230 m', f: [0.95], sync: 'part', a: [1.7, 1.7], d: [40, 40], note: '800 people; about 80 mm from side to side', ev: 'limited tuning in crowd tests, argued to spread through the crowd' },
  { s: 'Squibb Park', place: 'New York', reported: 2013, len: '122 m', f: [0.84], sync: 'none', note: 'no observation given in the table', ev: 'not stated', blank: true },
  { s: 'Luiz I', place: 'Portugal', reported: 2020, len: '391.5 m and 172 m', f: [0.73, 0.95], sync: 'none', note: 'two modes, each set off on its own', ev: 'none reported' },
];

/** Free glass discs: radius of the nodal circle ÷ radius of the disc. Kirchhoff 1850, p. 87 (public domain). Index: number of nodal diameters. */
export const DISCS = { strehlke: [[0.6792, 0.6782], [0.7811, 0.7802]], savart: [[0.6819, 0.6798, 0.6812], []], kirchhoff: [[[1 / 4, 0.68062], [1 / 3, 0.67941]], [[1 / 4, 0.78136], [1 / 3, 0.78088]]] };

/** Free square plate: first twelve rows of the table in Ritz 1909, p. 768 (public domain): [main terms, λ, Chladni's tone, semitones above G].
 *  The sixth row is printed u1v1; it belongs to u2v2. The marks + and − of the tones are kept in the name only. */
export const RITZ = [['u₁v₁', 12.43, 'G', 0], ['u₀v₂ − u₂v₀', 26.40, 'd', 7], ['u₀v₂ + u₂v₀', 35.73, 'e', 9], ['u₁v₂ ± u₂v₁', 80.8, 'h', 16], ['u₀v₃ ± u₃v₀', 237.1, 'gis₁+', 25], ['u₂v₂', 266.0, 'ais₁−', 27], ['u₁v₃ − u₃v₁', 316.1, 'h₁', 28], ['u₁v₃ + u₃v₁', 378, 'cis₂', 30], ['u₂v₃ ± u₃v₂', 746, 'fis₂', 35], ['u₀v₄ − u₄v₀', 886, 'gis₂', 37], ['u₀v₄ + u₄v₀', 941, 'gis₂+', 37], ['u₁v₄ ± u₄v₁', 1131, 'ais₂−', 39]];
