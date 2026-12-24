// Data for FLUID 7.8 and 7.10.
// Darcy 1856, Les fontaines publiques de la ville de Dijon, Appendix, Note D, pp. 592–593 (public domain), copied from page images of the scan at archive.org/details/bub_gb_42EUAAAAQAAJ.
// Column 0.35 m wide. Runs: [flow in litres per minute, head in metres of water (sand thickness included)]; Ritter's runs add the pressure above and below the sand in metres of water, counted from the air outside.
export const SANDS = [
  { key: '1', L: 0.58, name: 'first sand, not washed', rows: [[3.6, 1.11], [7.65, 2.36], [12, 4], [14.28, 4.9], [15.2, 5.02], [21.8, 7.63], [23.41, 8.13], [24.5, 8.58], [27.8, 9.86], [29.4, 10.89]] },
  { key: '2', L: 1.14, name: 'sand not washed', rows: [[2.66, 2.6], [4.28, 4.7], [6.26, 7.71], [8.6, 10.34], [8.9, 10.75], [10.4, 12.34]] },
  { key: '3', L: 1.71, name: 'washed sand', rows: [[2.13, 2.57], [3.9, 5.09], [7.25, 9.46], [8.55, 12.35]] },
  { key: '4', L: 1.7, name: 'washed sand, a little coarser', rows: [[5.25, 6.98], [7, 9.95], [10.3, 13.93]] },
];
export const RITTER = { L: 1.1, rows: [[18.8, 13.08, 9.48, -3.6], [18.3, 12.88, 12.88, 0], [18, 12.58, 9.8, -2.78], [17.4, 12.41, 12.87, 0.46], [18.1, 12.35, 12.8, 0.49], [14.9, 9.69, 8.86, -0.83], [12.1, 8.44, 12.84, 4.4], [9.8, 6.71, 6.71, 0], [7.9, 5.78, 12.81, 7.03], [8.65, 5.58, 5.58, 0], [4.5, 2.98, 2.98, 0], [4.15, 2.98, 12.86, 9.88]] };
// Tower's oil pressures (his Table XII, brass No. 2) as given by Reynolds 1886, Table V (public domain): [degrees from the line of load, lb per square inch]. Oil enters on the positive side.
export const TOWER = [[-29.339, 500], [0, 625], [29.339, 370]];
export const PSI = 0.0689476; // bar
// Our own summary of 105 packs of nearly equal grains; measured values collected from eight studies by B. Ghanbarian, arXiv:2001.10835, Table 1 (the table itself is not reproduced).
// c = d² e³ / ((1 − e)² k) is the constant that would make the bed formula exact for a pack. PACKS: [number of packs, mean grain size in µm, least c, mean c, greatest c] (geometric means).
export const PACKS = [[3, 2.23, 198, 258, 387], [4, 14.0, 212, 312, 624], [7, 39.3, 167, 211, 329], [19, 155.0, 166, 311, 1012], [31, 303.0, 159, 289, 725], [25, 648.0, 128, 330, 1248], [6, 1290.0, 208, 274, 409], [6, 3440.0, 251, 340, 458], [4, 5900.0, 398, 473, 530]];
// Counts of c in 14 steps of a quarter octave from 125 up.
export const CONSTANTS = { from: 125, steps: 4, counts: [2, 14, 13, 16, 12, 9, 13, 8, 6, 7, 1, 1, 2, 1] };
