// Published numbers for EPI 8.2, 8.4, 8.5 and 8.12: counts, estimates and dates only, no copied figures or tables of people.

/** MRC streptomycin trial, six months after entry. Counts [streptomycin and bed rest, bed rest alone], worst outcome last.
 *  Tallied from the data set strep_tb of the R package medicaldata 0.2.0, a reconstruction from the 1948 paper. Its rows are invented people, so only these totals are used.
 *  medicaldata comes under this licence:
 *
 *  MIT License
 *
 *  Copyright (c) 2021 medicaldata authors
 *
 *  Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal
 *  in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 *  copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
 *
 *  The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
 *
 *  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 *  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 *  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 *  SOFTWARE. */
export const SIX = [['considerable improvement', 28, 4], ['moderate or slight improvement', 10, 13], ['no change', 2, 3], ['moderate or slight deterioration', 5, 12], ['considerable deterioration', 6, 6], ['died', 4, 14]];
export const ENTRY = [['good', 8, 8], ['fair', 17, 20], ['poor', 30, 24]];
export const ARMS = [55, 52];
/** Crofton (2006): deaths in months 1 to 6 and 7 to 12. For the control group in months 1 to 6 Crofton gives 15, the reconstructed tables 14. */
export const LATER = [8, 9], CROFTON_FIRST = 15;

/** Ratios of odds ratios, not blinded over blinded: below 1 the unblinded side makes the treatment look better. The two rows of 2014 are ratios of HAZARD ratios, read the same way. The review of 2025 joins earlier material with outcomes on a scale. */
export const LEAN = [
  { name: 'Yes/no outcomes, 2012', note: '21 trials', est: 0.64, lo: 0.43, hi: 0.96, kind: 'same' },
  { name: 'Yes/no or scale, 2025', note: '43 trials', est: 0.71, lo: 0.55, hi: 0.92, kind: 'same' },
  { name: 'Hazard ratios, 7 usual, 2014', note: 'time to event', est: 0.73, lo: 0.57, hi: 0.93, kind: 'same' },
  { name: 'Hazard ratios, 4 atypical, 2014', note: 'time to event', est: 1.33, lo: 0.98, hi: 1.82, kind: 'same' },
  { name: 'Assessors, 2020', note: '46 meta-analyses', est: 1.01, lo: 0.86, hi: 1.18, kind: 'different' },
  { name: 'Patients who report, 2020', note: '18 meta-analyses', est: 0.91, lo: 0.61, hi: 1.34, kind: 'different' },
  { name: 'Patients, observer blind, 2020', note: '14 meta-analyses', est: 0.98, lo: 0.69, hi: 1.39, kind: 'different' },
  { name: 'Carers who decide, 2020', note: '29 meta-analyses', est: 1.01, lo: 0.84, hi: 1.19, kind: 'different' },
];
/** Placebo against no treatment, in standard deviations: below 0 the placebo group did better. Continuous outcomes: patients' reports and measured or observed values together. */
export const PLACEBO = [
  { name: 'Continuous outcomes, 2001', note: '82 trials', est: -0.28, lo: -0.38, hi: -0.19, kind: 'all' },
  { name: 'Continuous outcomes, 2010', note: '158 trials', est: -0.23, lo: -0.28, hi: -0.17, kind: 'all' },
  { name: 'Patient reports, 2010', note: '', est: -0.26, lo: -0.32, hi: -0.19, kind: 'all' },
  { name: 'Observer reports, 2010', note: '', est: -0.13, lo: -0.24, hi: -0.02, kind: 'all' },
  { name: 'Pain, 2010', note: '', est: -0.28, lo: -0.36, hi: -0.19, kind: 'pain' },
  { name: 'Pain: 4 acupuncture trials', note: 'alike', est: -0.68, lo: -0.85, hi: -0.50, kind: 'pain' },
  { name: 'Pain: 3 other trials', note: '', est: -0.13, lo: -0.28, hi: 0.03, kind: 'pain' },
];

/** Lind 1753, Part II, chapter IV, pp. 191-196 (public domain; long s modernised). `days`: length of the course. `said`: what Lind reports, 2 = marked, 1 = somewhat better, 0 = no good effect or no remarkable change, null = nothing said. */
export const LIND = [
  { key: 'citrus', name: 'oranges, lemon', dose: 'two oranges and one lemon given them every day', days: 6, said: [null, null, null, 2], report: 'The “most sudden and visible good effects”. One man was fit for duty after six days, spots and gums not yet right. The other was “the best recovered of any in his condition”.' },
  { key: 'cider', name: 'cider', dose: 'a quart of cider a day', days: 14, said: [1, 1, 1, 1], report: 'After the fortnight “in a fairer way of recovery than the others”: gums, weariness and weakness “somewhat abated”, appetite better.' },
  { key: 'vitriol', name: 'elixir of vitriol', dose: 'twenty-five gutts (drops) three times a day, and a gargle', days: 14, said: [2, 0, 0, 0], report: 'Mouths “much cleaner” from the gargle; no other good effect.' },
  { key: 'vinegar', name: 'vinegar', dose: 'two spoonfuls three times a day, and a gargle', days: 14, said: [0, null, null, 0], report: '“No remarkable alteration” after the fortnight, compared with others who had taken next to nothing.' },
  { key: 'sea', name: 'sea water', dose: 'half a pint every day, sometimes more or less', days: 14, said: [null, null, null, 0], report: '“No remarkable alteration”. These two were among the worst cases from the start, with stiff tendons behind the knee.' },
  { key: 'paste', name: 'spice paste', dose: 'the size of a nutmeg three times a day: garlic, mustard seed, rad. raphan., balsam of Peru, gum myrrh', days: 14, said: [null, null, null, 0], report: '“No remarkable alteration” after the fortnight. They also drank barley water with tamarinds.' },
];
/** side: 1 speaks for citrus, -1 against it or for something else, 0 neither. Sources: Milne 2012, Troehler 2003, Lind 1753. */
export const YEARS = [
  { year: 1498, side: 1, short: 'da Gama’s sick crew want oranges', text: 'Vasco da Gama’s sick sailors asked for oranges. The fruit had a reputation long before Lind.' },
  { year: 1593, side: 1, short: 'Hawkins praises the fruit', text: 'Richard Hawkins, off Brazil, called oranges and lemons “a certain remedy for this infirmity”.' },
  { year: 1617, side: 1, short: 'Woodall: lemon juice in each ship', text: 'John Woodall, surgeon of the East India Company, advised lemon juice for every ship. Lind does not mention Woodall.' },
  { year: 1747, side: 1, short: 'Lind’s twelve men', text: 'Lind compares six courses in twelve men at sea.' },
  { year: 1753, side: 1, short: 'Lind’s book', text: 'The trial fills a few pages of a long book. Lind also advises vegetables, and a “rob”, juice kept near boiling for hours. That destroyed much of the vitamin, then unknown.' },
  { year: 1754, side: -1, short: 'the Navy’s Board declines juice', text: 'The Sick and Hurt Board turned down a proposal to supply fruit juice. It was flooded with advice on scurvy, and Lind’s was one book among many.' },
  { year: 1772, side: 1, short: 'Lind’s 3rd edition: 232 patients', text: 'Letters from four naval surgeons on 232 patients cured with fruit juices. But no tables of Lind’s own cases, and kind words for malt wort.' },
  { year: 1776, side: -1, short: 'Cook praises malt wort', text: 'After voyages with little scurvy James Cook credited malt wort, cheap and easy to store, and thought little of the rob.' },
  { year: 1785, side: 1, short: 'figures from the American war', text: 'In that war Robertson and Blane kept counts on single ships and in whole fleets. Clark had published figures in 1773, from voyages to the East Indies. In the 1780s the Admiralty was still not convinced.' },
  { year: 1793, side: 1, short: 'a fleet at Madras without scurvy', text: 'A fleet with plenty of lemon juice, preserved with alcohol, reached Madras after nineteen weeks at sea without scurvy.' },
  { year: 1795, side: 1, short: 'the Navy issues lemon juice', text: 'Gilbert Blane, now on the Board, persuaded the Admiralty to issue lemon juice far more generously: 42 years after the book, 48 after the trial.' },
];

/** What the sources read here say about some comparisons up to 1947; the list is far from complete. Lind: Chalmers 2010; Hamilton, Nuremberg, Balfour: Chalmers 2010 and Chalmers et al. 2011. Columns: chance decided; person by person; next allocation hidden from those who admit; a treatment for ill people. 1 yes, 0 no, null not stated in the sources read. */
export const FIRSTS = [
  { year: 1747, name: 'Lind, scurvy', f: [null, null, null, 1], text: 'Lind gave six courses to twelve sick men and does not say how the pairs were chosen (lesson 8.4).' },
  { year: 1816, name: 'Hamilton, bloodletting', f: [0, 1, null, 1], text: 'Hamilton reported that 366 sick soldiers were “admitted, alternately” to three surgeons, of whom only one let blood.' },
  { year: 1835, name: 'Nuremberg, homeopathy', f: [1, null, null, 0], text: 'A society in Nuremberg shuffled vials of a homeopathic dilution and of snow water before handing them out. No illness was treated.' },
  { year: 1854, name: 'Balfour, belladonna', f: [0, 1, null, 0], text: 'Balfour divided 151 boys by taking them alternately from a list, to see whether belladonna prevents scarlet fever.' },
  { year: 1898, name: 'Fibiger, diphtheria serum', f: [0, 1, null, 1], text: 'Fibiger is recorded as giving the serum to alternate patients (Doll).' },
  { year: 1931, name: 'Amberson, gold salt', f: [1, 0, null, 1], text: 'Amberson and colleagues matched two groups of twelve; one toss of a coin decided for a whole group.' },
  { year: 1931, name: 'Doull, ultraviolet and colds', f: [1, null, null, 0], text: 'Doull and colleagues: named by Chalmers and colleagues as random allocation. Prevention, not treatment.' },
  { year: 1937, name: 'Theobald, vitamins', f: [1, null, null, 0], text: 'Theobald, on preventing illness in pregnancy: named by Chalmers and colleagues as random allocation.' },
  { year: 1941, name: 'Bell, cough vaccine', f: [1, null, null, 0], text: 'Bell: named by Chalmers and colleagues as random allocation. A whooping cough vaccine.' },
  { year: 1943, name: 'MRC, patulin for colds', f: [0, 1, 1, 1], text: 'Patulin for the common cold: strict rotation over four coded groups, doctor and patient blind.' },
  { year: 1944, name: 'Feldman and Hinshaw', f: [1, 1, null, 1], text: 'Feldman and Hinshaw tossed a coin within matched pairs of patients with tuberculosis.' },
  { year: 1946, name: 'MRC, cough vaccine', f: [1, 1, null, 0], text: 'By Doll’s account this whooping cough trial randomised individuals a few months before the streptomycin trial, but reported only in 1951.' },
  { year: 1947, name: 'MRC, streptomycin', f: [1, 1, 1, 1], text: 'Random numbers for each sex at each centre, sealed in envelopes. Reported in 1948.' },
];
