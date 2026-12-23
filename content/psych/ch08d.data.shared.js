// Published numbers for PSYCH 8.10–8.13. Summaries computed for this page from open files, or tables of the papers named here; no trial rows.

/* 8.10. 53 observers, 1,404 pictures with a change: number found and correctly located in each second from 0 to 28 s.
   Computed from Amiri, Raza, Le Moan & Hernandez-Andres, Zenodo 22862901, CC BY 4.0 (observer 3 left out, as in the authors' own main analysis). */
export const FOUND = {
  all: { n: 1404, name: 'all changes', by: [0, 0, 2, 61, 58, 113, 19, 101, 11, 108, 59, 37, 53, 14, 71, 6, 54, 49, 36, 38, 8, 31, 4, 20, 11, 12, 16, 3], gaveUp: 261, late: 119, elsewhere: 29, median: 10.9 },
  colour: { n: 474, name: 'a colour', by: [0, 0, 1, 38, 31, 51, 15, 40, 6, 44, 22, 5, 17, 11, 16, 2, 17, 14, 11, 9, 0, 8, 2, 3, 3, 3, 4, 1], gaveUp: 67, late: 22, elsewhere: 11, median: 9.0 },
  shape: { n: 468, name: 'a shape', by: [0, 0, 1, 15, 21, 35, 4, 37, 4, 39, 22, 19, 15, 1, 43, 4, 20, 15, 14, 13, 6, 12, 0, 7, 2, 2, 2, 0], gaveUp: 74, late: 33, elsewhere: 8, median: 11.0 },
  orientation: { n: 462, name: 'a direction', by: [0, 0, 0, 8, 6, 27, 0, 24, 1, 25, 15, 13, 21, 2, 12, 0, 17, 20, 11, 16, 2, 11, 2, 10, 6, 7, 10, 2], gaveUp: 120, late: 64, elsewhere: 10, median: 12.7 },
};
export const CYCLE = 3.5; // s, about, for picture, grey, changed picture, grey
/** Found by the end of cycles 1 to 8, counted from the unrounded times. */
export const BY_CYCLE = { all: [5, 254, 477, 636, 767, 898, 953, 995], colour: [2, 137, 227, 281, 316, 350, 363, 374], shape: [3, 76, 158, 213, 280, 328, 347, 353], orientation: [0, 41, 92, 142, 171, 220, 243, 268] };
/** Each of the 53 people: [found, shown]. */
export const PEOPLE = [[11, 26], [11, 27], [12, 26], [12, 26], [14, 26], [15, 26], [15, 26], [15, 26], [15, 27], [15, 27], [15, 27], [16, 26], [16, 27], [16, 27], [17, 26], [17, 26], [17, 26], [17, 27], [17, 27], [17, 27], [18, 26], [18, 27], [19, 26], [19, 26], [19, 26], [19, 26], [19, 26], [19, 27], [19, 27], [19, 27], [20, 26], [20, 26], [20, 26], [20, 28], [21, 26], [21, 26], [21, 27], [21, 27], [21, 27], [21, 27], [21, 27], [22, 26], [22, 26], [22, 26], [22, 27], [23, 26], [23, 26], [23, 27], [23, 27], [24, 26], [24, 27], [25, 27], [27, 27]];
/** Rensink, O'Regan & Clark 1997, Experiment 1: mean number of switches before the change was named; one switch takes 0.64 s. */
export const R1997 = [{ name: 'grey between, side matter', switches: 17.1, s: 10.9, blank: true }, { name: 'grey between, main matter', switches: 7.3, s: 4.7, blank: true }, { name: 'no grey between', switches: 1.4, s: 0.9, blank: false }];

/* 8.11. Simons & Chabris 1999, Table 1 as people out of 12. */
export const CELLS = [['through', 'umbrella', [7, 11, 4, 5]], ['through', 'gorilla', [1, 8, 1, 3]], ['solid', 'umbrella', [12, 7, 10, 7]], ['solid', 'gorilla', [5, 10, 6, 7]]]
  .flatMap(([film, object, k]) => k.map((x, i) => ({ film, object, task: i < 2 ? 'easy' : 'hard', team: i % 2 ? 'black' : 'white', k: x })));
/** Reported it, out of how many. */
export const REPORTS = [{ name: '1999, all groups', k: 104, n: 192 }, { name: '1999, gorilla, one group', k: 5, n: 12 }, { name: '1999, gorilla beats chest', k: 6, n: 12 }, { name: '2010, new film, new to it', k: 23, n: 41 }, { name: '2010, knew the idea', k: 23, n: 23 }, { name: '2013, radiologists', k: 4, n: 24 }];
/** Nartker, Firestone, Egeth & Phillips 2025 (CC BY 4.0): d′ of the forced choice among people who had said that they noticed nothing. */
export const RESIDUE = [{ name: 'Exp. 1: which side', d: 0.51, lo: 0.16, hi: 0.85, side: true }, { name: 'Exp. 5: which side', d: 0.03, lo: -0.04, hi: 0.11, side: true }, { name: 'Exp. 5: colour', d: 0.12, lo: 0.02, hi: 0.23 }, { name: 'Exp. 5: shape', d: 0.23, lo: 0.13, hi: 0.33 }];
export const EXP5 = { yes: 0.71, false: 0.073 };

/* 8.12. */
/** Marx, Hansen-Goos, Thrun & Einhäuser 2014, Exp. 1, computed from Zenodo 262196 (CC BY 4.0): people × lags: [first right, second right, both right] of 96. */
export const MARX = { lags: [1, 2, 3, 4, 7], free: [0.78, 0.79, 0.83, 0.87, 0.88], people: [
  [[70, 47, 44], [75, 43, 40], [73, 58, 54], [74, 61, 57], [70, 60, 54]], [[72, 54, 48], [87, 64, 61], [87, 69, 65], [84, 76, 74], [85, 73, 71]],
  [[68, 29, 27], [79, 41, 38], [87, 51, 51], [84, 63, 62], [74, 60, 57]], [[55, 32, 24], [64, 43, 35], [63, 53, 47], [64, 55, 47], [60, 54, 50]],
  [[82, 69, 63], [93, 83, 83], [90, 89, 86], [91, 94, 90], [93, 86, 85]], [[60, 43, 35], [69, 49, 47], [73, 59, 54], [81, 73, 68], [81, 69, 65]],
  [[71, 58, 50], [87, 57, 53], [82, 62, 59], [83, 74, 70], [86, 72, 67]], [[61, 41, 38], [73, 61, 54], [79, 59, 56], [79, 61, 54], [71, 64, 58]]] };
/** 84 people, scores by lag: means and spreads between persons computed here from Clinton S. Haarlem, “Statistical analysis and raw data for ‘Critical flicker fusion thresholds predict attentional blink magnitude’”, Zenodo 20544086 (2026), CC BY 4.0. */
export const HAARLEM = { lags: [1, 2, 3, 4, 5, 6, 7], first: [0.609, 0.946, 0.963, 0.964, 0.966, 0.955, 0.963], second: [0.892, 0.624, 0.605, 0.58, 0.679, 0.733, 0.756], spread: [0.119, 0.199, 0.225, 0.219, 0.224, 0.223, 0.215] };
/** Broadbent & Broadbent 1987, Table 1: second word right after a right first word, and after a wrong one. */
export const WORDS = { lags: [1, 2, 3, 4], right: [0.19, 0.09, 0.1, 0.2], wrong: [0.58, 0.2, 0.21, 0.13] };

/* 8.13. Mean times in ms and wrong answers in %, computed here except “as printed”. Blocks: Ganis & Kievit 2015. Letters: Rombaux, Vannuscorps, Beaulieu & Gas, Zenodo 25486855 (CC BY 4.0), the 55 of 84 children who met the authors' criteria. Animals: Ebert, Jost & Jansen, Zenodo 14275869 (CC BY 4.0), the 98 of 138 children with usable data. */
export const TURNED = {
  same: { name: '54 people, block figures, same pairs', x: [0, 50, 100, 150], y: [1489, 2362, 2984, 3282], se: [77, 100, 123, 130], wrong: [6.5, 5.0, 9.9, 14.0] },
  all: { name: '54 people, all pairs, as printed', x: [0, 50, 100, 150], y: [1801, 2415, 3026, 3191], se: [77, 106, 120, 117], wrong: [5.3, 7.3, 13.4, 18.8] },
  letters: { name: '55 children, letters', x: [0, 90, 180, 90], y: [1778, 2487, 3129, 2577], se: [71, 80, 127, 101], wrong: [6, 11, 22, 11] },
  animals: { name: '98 children aged 4 to 6, animals', x: [0, 90, 180, 90], y: [1791, 2229, 2784, 2223], se: [51, 95, 128, 81], wrong: [11, 15, 36, 15] },
};
/** Slopes of the 54 people, same pairs: counts in bins of 2.5 ms per degree from −5 to 25. */
export const SLOPES = { from: -5, step: 2.5, n: [1, 0, 0, 3, 9, 7, 12, 7, 5, 4, 2, 4] };
/** Turns in degrees (steps of 10) at which at least a fifth of every block of figure k is visible: [figure, its mirror image]. Checked in the tests. */
export const VIEWS = [[[10,20,30,40,50,60,120,130,140,150,160,170,180,190,200,210,220,230,240,250,290,300,310,320,330,340,350],[10,20,30,40,50,60,70,110,120,130,140,150,160,170,180,190,200,210,220,230,240,300,310,320,330,340,350]],[[10,20,30,40,50,60,120,130,140,150,160,170,180,190,200,210,220,230,240,300,310,320,330,340,350],[10,20,30,40,50,60,120,130,140,150,160,170,180,190,200,210,220,230,240,300,310,320,330,340,350]],[[20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,200,210,220,230,240,250,260,270,280,290,300,310,320,330],[30,40,50,60,70,80,90,100,110,120,130,140,150,160,200,210,220,230,240,250,260,270,280,290,300,310,320,330,340]],[[20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,210,220,230,240,250,260,270,280,290,300,310,320,330],[30,40,50,60,70,80,90,100,110,120,130,140,150,200,210,220,230,240,250,260,270,280,290,300,310,320,330,340]]];
