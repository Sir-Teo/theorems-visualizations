// Published measurements used in PSYCH 7.7–7.10. No names, worker numbers or other identifiers; rows are sorted, so their order says nothing.
/** Share of fusions (hundredths) for voice ba on lips ga: 20 people (rows) × 14 recordings (columns), both sorted by their mean.
 *  From the NED model pack of the Beauchamp Lab (Magnotti and Beauchamp), https://openwetware.org/wiki/Beauchamp:NED, CC BY-SA 3.0; sorted here, and this table keeps that licence. */
export const FUSIONS = [[0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,20,0,0,0,0,0,0],[0,0,0,0,0,0,0,30,0,0,0,0,0,0],[0,10,0,0,0,0,0,0,0,10,10,10,0,10],[0,0,0,0,0,0,0,0,0,0,0,0,0,100],[0,0,0,0,0,0,0,0,0,0,0,0,10,100],[0,0,0,0,0,0,0,0,0,0,0,10,60,100],[30,0,0,0,0,0,0,60,0,30,10,100,0,60],[0,0,0,50,0,0,20,70,60,20,0,20,0,60],[10,0,0,10,55,30,40,40,30,30,50,20,20,20],[40,0,0,10,0,70,10,100,0,60,100,80,70,100],[30,0,95,60,85,50,100,30,90,50,80,40,90,70],[10,60,10,20,10,100,80,20,100,100,100,80,100,100],[0,90,40,100,100,100,100,0,100,100,90,100,100,100],[0,30,100,90,95,70,100,100,100,90,90,100,100,100],[0,100,100,100,100,100,90,100,100,100,100,90,100,100],[60,100,80,100,100,100,100,100,100,100,100,90,100,90],[90,100,100,100,100,100,100,90,100,100,100,100,90,100]].map((row) => row.map((x) => x / 100));
/** Answers ba / da / ga, 60 people × 10 trials, by voice and lips. Counted from the CIMS pack of the Beauchamp Lab (Magnotti and Beauchamp 2017),
 *  https://openwetware.org/wiki/Beauchamp:CIMS_McGurk, CC BY-SA 3.0; summed here, and this table keeps that licence. */
export const ANSWERS = { 'ba ba': [579, 17, 4], 'ba da': [327, 260, 13], 'ba ga': [339, 240, 21], 'da ba': [4, 587, 9], 'da da': [6, 584, 10], 'da ga': [10, 588, 2], 'ga ba': [16, 11, 573], 'ga da': [4, 29, 567], 'ga ga': [1, 9, 590] };
/** 34 people: % of “da” answers, and words correct with the face minus without it (score as in the file, which does not state its scale).
 *  Data of Magnotti and colleagues, https://openwetware.org/wiki/Beauchamp:DataSharing (“To the extent possible under law, we waive all copyright and related or neighboring rights to the materials on this page”). */
export const GAINS = [[0,9],[0,18],[0,37],[0,43],[4,48],[4,67],[5,12],[8,89],[10,34],[15,35],[15,44],[31,52],[38,62],[41,48],[51,78],[61,68],[64,33],[68,51],[73,48],[81,50],[88,63],[89,41],[91,17],[94,30],[94,39],[94,51],[94,85],[95,42],[96,71],[96,73],[98,48],[99,29],[100,67],[100,71]];
/** Mean rates printed in the cited papers, % (voice ba, lips ga; Japan: 15 recordings of several kinds). */
export const RATES = [{ name: 'adults, 1976', y: 98 }, { name: 'students, 1978', y: 64 }, { name: 'China, 2025', y: 48 }, { name: 'USA, 2025', y: 44 }, { name: '165 adults, 2015', y: 37 }, { name: 'Japan, 2024', y: 23 }];

/** Alais and Burr 2004, Fig 2B: widths in degrees read off the printed figure by eye (approximate). Each row: blob size, light alone, both. */
export const WIDTHS = { LM: { sound: 8.6, rows: [[4, 1.24, 1.86], [32, 7.5, 5.8], [64, 19.9, 5.5]] }, DA: { sound: 7.7, rows: [[1.6, 1.06, 1.06], [38, 5, 4.2], [50, 15.4, 5.8]] }, SD: { sound: 4.8, rows: [[1.6, 0.99, 1.19], [38, 5.8, 3.7], [50, 7.95, 6.7], [64, 14.6, 6.4]] } };
/** Patrick Bruns 2022, https://www.fdr.uni-hamburg.de/record/10191, CC BY 4.0. Changed here: ten sighted controls, block 1 only, answers in buttons (12 in a row) turned into
 *  shifts against the same person’s answers to the sound alone, then averaged. Rows: light − sound (°), trials, shift of the sound answer, its standard error, shift of the light answer. */
export const SHIFTS = [[-30, 100, -3.98, 1.253, 0.62], [-20, 200, -2.965, 0.858, 0.17], [-10, 300, -1.677, 0.496, 0.043], [0, 400, -0.155, 0.224, 0.043], [10, 300, 1.627, 0.351, 0], [20, 200, 2.62, 0.697, -0.22], [30, 100, 3.12, 0.973, -0.2]];
/** The same block, one cue alone: mean button at −15, −5, 5 and 15°. */
export const ALONE = { sound: [2.6, 4.84, 7.99, 11.12], light: [1.81, 4.74, 8.48, 10.98], soundScatter: 2.2, lightScatter: 0.55 }; // scatter: standard deviation within a person at the two inner places
/** Bruns and colleagues 2022, Table 1, sighted controls: mean BIC, lower is better. */
export const SCORES = [['one or two: matching', 880], ['one or two: selection', 893], ['one or two: averaging', 913], ['never joined', 1032], ['always joined', 1860]];

/** van Noorden 1975, read off the printed figures by eye (±0.3 semitone). [T in ms, semitones]. Fig 2.9: the listener’s own adjustment, listeners LvN (van Noorden) and GW. Fig 2.7: slow sweep, mean of three listeners. */
export const EDGES = {
  own: { one: { LvN: [[40, 2.1], [60, 1.9], [80, 3.4], [100, 3.4], [120, 4], [140, 5.1], [160, 7.8], [180, 13.5], [200, 15.7]], GW: [[40, 2.8], [60, 2.8], [80, 2.2], [100, 2.2], [120, 1.9], [140, 5.9], [160, 8.3], [180, 9.9], [200, 12.4]] }, two: { LvN: [[30, 1.5], [40, 1.3], [60, 1], [80, 1], [100, 0.9], [200, 0.9], [400, 1.2]], GW: [[30, 1], [200, 0.6], [400, 0.6]] } },
  sweep: { one: { mean: [4, 4, 4.6, 4.9, 6, 7, 8.1, 9.6, 10.7, 12.4].map((y, i) => [60 + 10 * i, y]) }, two: { mean: [2.7, 3, 3.1, 2.8, 3.9, 3.4, 3.9, 3, 3.1, 3.7].map((y, i) => [60 + 10 * i, y]) } },
};

/** Own name noticed in the ignored ear. Counts k of n where they are known (Moray’s “four of the twelve participants” as cited by Röer and Cowan 2021; no count found for Wood and Cowan); the two quartiles of 2021 were counted back here from the printed 38% and 21% and their standard errors. */
export const NAMED = [
  { name: 'Moray 1959', k: 4, n: 12 }, { name: 'Wood & Cowan 1995', share: 34.6 }, { name: 'Röer & Cowan 2021', k: 23, n: 80 },
  { name: '2001, low span', k: 13, n: 20, group: 'low' }, { name: '2001, high span', k: 4, n: 20, group: 'high' }, { name: '2021, low span', k: 8, n: 21, group: 'low' }, { name: '2021, high span', k: 3, n: 14, group: 'high' },
];
