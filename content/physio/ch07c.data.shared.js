// Small published extracts used by PHYSIO 7.9 and 7.12. Nothing here is about identifiable people.
//
// Licences differ by row and are given per table. Al-kahtani and colleagues' appendix is NOT openly
// licensed (copyright University of Chicago Press), so only the few rows the lesson draws are quoted
// here, each with its page and the original measurer; Rocha and colleagues' copy is CC BY-NC-ND and
// only the values printed in its own text are quoted. Honetschlägerová and colleagues' Table 2 is
// CC BY 4.0 and may be redistributed with attribution; Just and colleagues' Table 2 is not openly
// licensed and is quoted in part, on the same terms as the first. Measured values are facts, not expression;
// these extracts are cited rather than offered as a licensed dataset.

/** Relative medullary thickness RMT = 10 x medullary thickness / (length x breadth x width)^(1/3),
 *  with body mass, read from Appendix Table A1 (pp. 359-363) of Al-kahtani MA, Zuleta C,
 *  Caviedes-Vidal E, Garland T Jr (2004) Physiol Biochem Zool 77:346-365. Habitat: A aquatic,
 *  M mesic, SD semidesert, D desert, DM mixed. The measurers are named in the paper's own column. */
export const RODENT_RMT = [
  ['African porcupine', 2.7, 20, 'DM'], ['Patagonian cavy', 5.7, 12.5, 'D'], ['capybara', 2.1, 53, 'M'],
  ['American beaver', 1.3, 25, 'A'], ['nutria', 3.5, 10, 'A'], ['muskrat', 7.45, 0.9, 'A'],
  ['field vole', 5.8, 0.03, 'M'], ['golden hamster', 8.6, 0.0593, 'SD'], ['common hamster', 5.69, 0.108, 'M'],
  ['Gerbillurus setzeri', 8.35, 0.028, 'D'], ['Gerbillurus paeba', 5.97, 0.029, 'D'], ['Indian desert gerbil', 12.6, 0.062, 'D'],
  ['jird', 10.34, 0.0671, 'D'], ['sand rat (Psammomys)', 10.7, 0.15, 'D'], ['Gerbillus gerbillus', 10.17, 0.0215, 'D'],
  ['Tympanoctomys barrerae', 9.41, 0.08679, 'D'], ['chinchilla', 9.6, 0.475, 'D'],
].map(([name, rmt, mass, habitat]) => ({ name, rmt, mass, habitat }));

/** Maximum urine osmolality (mmol/kg H2O) for the species the lesson names. `bound: true` marks a
 *  censored lower bound. `mass` is given only where a read source gives one, and is then from the
 *  Al-kahtani appendix above (the two gerbils, the hamster and the sand rat) or, for Notomys, from
 *  the note in this chapter's source set ("about 35 g"). `from` names the source of the osmolality. */
export const MAX_OSM = [
  { name: 'Australian hopping mouse', value: 9000, bound: true, mass: 0.035, from: 'Rocha et al. 2021, introduction' },
  { name: 'Gerbillurus setzeri', value: 5370, mass: 0.028, from: 'Al-kahtani et al. 2004, p. 350' },
  { name: 'Gerbillurus paeba', value: 4840, mass: 0.029, from: 'Al-kahtani et al. 2004, p. 350' },
  { name: 'black-tailed tree rat', value: 7630, from: 'Al-kahtani et al. 2004, p. 350' },
  { name: 'white-throated woodrat', value: 2670, from: 'Al-kahtani et al. 2004, p. 350' },
  { name: 'golden hamster', value: 4000, mass: 0.0593, from: 'Kriz et al. 2026, species section' },
  { name: 'sand rat (Psammomys)', value: 5000, mass: 0.15, from: 'Kriz et al. 2026, species section' },
];
/** Concentrating ability by species, as Kriz, Kaissling & Le Hir (2026) list it (mosmol/L). */
export const KRIZ_SPECIES = [
  { name: 'mountain beaver', value: 600, note: 'about twice plasma, and independent of urea; it has no outer medulla and no long descending thin limbs' },
  { name: 'human', value: 1200, note: '85 short loops to 15 long ones' },
  { name: 'rabbit', value: 1400, note: '34 short loops to 64 long ones' },
  { name: 'rat', value: 3000, note: 'two thirds short loops' }, { name: 'mouse', value: 4000 },
  { name: 'hamster', value: 4000 }, { name: 'sand rat (Psammomys)', value: 5000, note: 'giant vascular bundles' },
];

/** Basal renal haemodynamics in anaesthetized rats, Table 2 of Honetschlägerová Z, Sadowski J,
 *  Kompanowska-Jezierska E, Maxová H, Táborský M, Kujal P, Červenka L (2023) Hypertens Res
 *  46:2340-2355, CC BY 4.0. MAP mmHg, RBF mL/min/g, mean +/- SEM. ACF = aorto-caval fistula. */
export const RAT_BASAL = [
  { group: 'normotensive, sham', n: 25, map: 107, mapSem: 2, rbf: 8.48, rbfSem: 0.42, holds: 80 },
  { group: 'normotensive, ACF', n: 26, map: 88, mapSem: 2, rbf: 6.55, rbfSem: 0.22, holds: 80 },
  { group: 'Ren-2 hypertensive, sham', n: 26, map: 156, mapSem: 3, rbf: 11.45, rbfSem: 0.56, holds: 100 },
  { group: 'Ren-2 hypertensive, ACF', n: 27, map: 98, mapSem: 2, rbf: 8.13, rbfSem: 0.29, holds: 80 },
];
/** Autoregulatory strength after a 20 mmHg step increase in renal arterial pressure, as percentages of
 *  perfect autoregulation (mean +/- SEM), Table 2 of Just A, Kurtz L, de Wit C, Wagner C, Kurtz A,
 *  Arendshorst WJ (2009) J Am Soc Nephrol 20:1577-1585. Mice. The windows are the paper's own. `dip` is the
 *  first fall of resistance below its level before the step, in the first second, from the Results text
 *  (which gives -22 +/- 4 and -37 +/- 6). Licence: the article is free to read but not openly licensed;
 *  only the few values the lesson draws are quoted here, cited rather than offered as a dataset. */
export const MOUSE_STEP = [
  { group: 'wild type', n: 6, total: 102, totalSem: 11, dip: -22, dipSem: 4, myo: 22, myoSem: 6, tgf: 75, tgfSem: 10, third: 27, thirdSem: 7 },
  { group: 'connexin 40 knockout', n: 6, total: 24, totalSem: 17, dip: -37, dipSem: 6, myo: 23, myoSem: 7, tgf: 18, tgfSem: 8, third: 18, thirdSem: 7 },
];
export const STEP_WINDOWS = [[1, 5, 'myogenic'], [5, 25, 'TGF (and a fourth mechanism)'], [25, 100, 'a third mechanism']];
export const STEP_FROM = 65, STEP_TO = 85; // mmHg: the wild-type mice rested at 85 +/- 5 (Table 1) and were stepped back up from 20 below

/** Computed for this page, not published: the swing (mM, half of peak to peak) of macula densa chloride in the last
 *  160 s of an 800 s run of tgfOne in ch07c.model.shared.js, one row per delay (1 to 6 s by 0.5), one column per
 *  gain (1 to 8 by 0.5). Shipped because the 165 runs take over a second; the test recomputes a sample. */
export const TGF_GAINS = [1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6,6.5,7,7.5,8], TGF_DELAYS = [1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6];
export const TGF_SWING = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.01, 0.24, 1.02],
  [0, 0, 0, 0, 0, 0, 0, 0, 0.01, 0.02, 0.31, 1.48, 2.02, 2.36, 2.6],
  [0, 0, 0, 0, 0, 0, 0.01, 0.2, 1.51, 2.94, 3.47, 3.06, 2.95, 3.11, 3.26],
  [0, 0, 0, 0, 0, 0.07, 2.03, 3.64, 4.38, 4.85, 5.18, 5.41, 5.58, 5.71, 5.81],
  [0, 0, 0, 0, 0.07, 3.01, 4.54, 5.36, 5.89, 6.24, 6.49, 6.68, 6.81, 6.92, 7],
  [0, 0, 0, 0.01, 2.61, 4.98, 6.02, 6.67, 7.11, 7.42, 7.66, 7.83, 7.96, 8.06, 8.14],
  [0, 0, 0, 0.29, 4.8, 6.33, 7.22, 7.8, 8.2, 8.48, 8.7, 8.87, 8.99, 9.1, 9.18],
  [0, 0, 0, 3.09, 6.14, 7.44, 8.22, 8.74, 9.12, 9.4, 9.62, 9.79, 9.93, 10.04, 10.14],
  [0, 0, 0.02, 4.97, 7.24, 8.37, 9.09, 9.59, 9.95, 10.21, 10.42, 10.59, 10.73, 10.84, 10.94],
  [0, 0, 0.21, 6.23, 8.15, 9.2, 9.85, 10.31, 10.65, 10.9, 11.1, 11.26, 11.4, 11.51, 11.61],
];
