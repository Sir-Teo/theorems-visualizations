// Data for EPI 8.8, 8.9 and 8.11 (views in ch08c.viz.js). Published counts of whole trials and published summary results only; no records of single people.
// A trial is [name, year, events treated, people treated, events control, people control].

/** 33 trials of intravenous streptokinase against placebo or no such treatment after a heart attack; deaths, in the order of the file. After Lau et al. (1992),
 *  N. Engl. J. Med. 327, 248, as tabulated in dat.lau1992 of the R package metadat 1.6-0 (W. Viechtbauer and others, GPL >= 2, https://cran.r-project.org/package=metadat). */
export const SK = [
  ['Fletcher', 1959, 1, 12, 4, 11],
  ['Dewar', 1963, 4, 21, 7, 21],
  ['European 1', 1969, 20, 83, 15, 84],
  ['European 2', 1971, 69, 373, 94, 357],
  ['Heikinheimo', 1971, 22, 219, 17, 207],
  ['Italian', 1971, 19, 164, 18, 157],
  ['Australian 1', 1973, 26, 264, 32, 253],
  ['Frankfurt 2', 1973, 13, 102, 29, 104],
  ['NHLBI SMIT', 1974, 7, 53, 3, 54],
  ['Frank', 1975, 6, 55, 6, 53],
  ['Valere', 1975, 11, 49, 9, 42],
  ['Klein', 1976, 4, 14, 1, 9],
  ['UK Collab', 1976, 38, 302, 40, 293],
  ['Austrian', 1977, 37, 352, 65, 376],
  ['Australian 2', 1977, 25, 123, 31, 107],
  ['Lasierra', 1977, 1, 13, 3, 11],
  ['N Ger Collab', 1977, 63, 249, 51, 234],
  ['Witchitz', 1977, 5, 32, 5, 26],
  ['European 3', 1979, 18, 156, 30, 159],
  ['ISAM', 1986, 54, 859, 63, 882],
  ['GISSI-1', 1986, 628, 5860, 758, 5852],
  ['Olson', 1986, 1, 28, 2, 24],
  ['Baroffio', 1986, 0, 29, 6, 30],
  ['Schreiber', 1986, 1, 19, 3, 19],
  ['Cribier', 1986, 1, 21, 1, 23],
  ['Sainsous', 1986, 3, 49, 6, 49],
  ['Durand', 1987, 3, 35, 4, 29],
  ['White', 1987, 2, 107, 12, 112],
  ['Bassand', 1987, 4, 52, 7, 55],
  ['Vlay', 1988, 1, 13, 2, 12],
  ['Kennedy', 1988, 12, 191, 17, 177],
  ['ISIS-2', 1988, 791, 8592, 1029, 8595],
  ['Wisenberg', 1988, 2, 41, 5, 25],
];

/** 22 trials of intravenous magnesium after a heart attack; deaths. After the Cochrane review of Li et al. (2007), as tabulated in dat.li2007 of metadat 1.6-0 (GPL >= 2).
 *  The older table dat.egger2001 gives other counts for some of these trials; it is not used here. */
export const MG = [
  ['Morton', 1984, 1, 40, 2, 36],
  ['Rasmussen', 1986, 4, 56, 14, 74],
  ['Smith', 1986, 2, 92, 7, 93],
  ['Abraham', 1987, 1, 48, 1, 46],
  ['Ceremuzynski', 1989, 1, 25, 3, 23],
  ['Shechter', 1990, 1, 50, 9, 53],
  ['Singh', 1990, 6, 81, 11, 81],
  ['Feldstedt', 1991, 10, 150, 8, 148],
  ['Shechter', 1991, 2, 21, 4, 25],
  ['Woods', 1992, 90, 1150, 118, 1150],
  ['Wu', 1992, 5, 125, 12, 102],
  ['Thogersen', 1995, 4, 130, 8, 122],
  ['Shechter', 1995, 4, 96, 17, 98],
  ['ISIS-4', 1995, 2216, 29011, 2103, 29039],
  ['Bhargava', 1995, 3, 40, 3, 38],
  ['Urek', 1996, 1, 31, 0, 30],
  ['Raghu', 1999, 6, 169, 18, 181],
  ['MAGIC', 2000, 475, 3113, 472, 3100],
  ['Gyamlani', 2000, 2, 50, 10, 50],
  ['Santoro', 2000, 0, 75, 1, 75],
  ['Zhu', 2002, 101, 1691, 134, 1488],
  ['Nakashima', 2004, 1, 89, 3, 91],
];

/** 13 trials of BCG vaccine against tuberculosis; cases. After Colditz et al. (1994), JAMA 271, 698, as tabulated in dat.bcg of metadat 1.6-0 (GPL >= 2); the file gives
 *  cases and non-cases, added up here. Last two entries: distance from the equator in degrees, and how people were assigned. Sorted by that distance. */
export const BCG = [
  ['Ferguson', 1949, 6, 306, 29, 303, 55, 'random'],
  ['Hart', 1977, 62, 13598, 248, 12867, 52, 'random'],
  ['Aronson', 1948, 4, 123, 11, 139, 44, 'random'],
  ['Stein', 1953, 180, 1541, 372, 1451, 44, 'alternate'],
  ['Rosenthal ’60', 1960, 3, 231, 11, 220, 42, 'random'],
  ['Rosenthal ’61', 1961, 17, 1716, 65, 1665, 42, 'systematic'],
  ['Comstock ’69', 1969, 5, 2498, 3, 2341, 33, 'systematic'],
  ['Comstock ’76', 1976, 27, 16913, 29, 17854, 33, 'systematic'],
  ['Coetzee', 1968, 29, 7499, 45, 7277, 27, 'random'],
  ['Vandiviere', 1973, 8, 2545, 10, 629, 19, 'random'],
  ['Comstock ’74', 1974, 186, 50634, 141, 27338, 18, 'systematic'],
  ['Frimodt-M.', 1973, 33, 5069, 47, 5808, 13, 'alternate'],
  ['TPT Madras', 1980, 505, 88391, 499, 88391, 13, 'random'],
];

/** The seven trials of the Cochrane logo: deaths of newborn infants after treatment of the mother with a corticosteroid before a preterm birth, and without it. From the data set
 *  `cochrane` of the R package rmeta 3.0 (T. Lumley, GPL-2, https://cran.r-project.org/package=rmeta). The file gives no years and no source papers; `Tauesch` there is Taeusch. */
export const LOGO = [
  ['Auckland', null, 36, 532, 60, 538],
  ['Block', null, 1, 69, 5, 61],
  ['Doran', null, 4, 81, 11, 63],
  ['Gamsu', null, 14, 131, 20, 137],
  ['Morrison', null, 3, 67, 7, 59],
  ['Papageorgiou', null, 1, 71, 7, 75],
  ['Taeusch', null, 8, 56, 10, 71],
];

/** Later results on deaths within 28 days of birth, as printed: [risk ratio, lower, upper] and deaths per 1,000 [with, without].
 *  ACTION-I: WHO ACTION Trials Collaborators (2020), abstract, 278 of 1,417 and 331 of 1,406 liveborn infants. ACT: Althabe et al. (2015), Table 5 and Results (cluster trial; limits allow for
 *  the clusters): 566 of 2,520 and 524 of 2,258 of the smallest infants, 1,300 of 47,394 and 1,211 of 50,743 of all. Review: McGoldrick et al. (2020), abstract, 22 studies, 10,609 infants. */
export const LATER = {
  review: { rr: [0.78, 0.70, 0.87] },
  action: { rr: [0.84, 0.72, 0.97], dead: [278, 1417, 331, 1406] },
  actSmall: { rr: [0.96, 0.87, 1.06], dead: [566, 2520, 524, 2258] },
  actAll: { rr: [1.12, 1.02, 1.22], dead: [1300, 47394, 1211, 50743] },
  actTerm: { rr: [1.21, 1.07, 1.36] },
};

/** Dated steps: [year on the axis, year as told, what happened, trials then pooled or 0, women in them or 0, 'one' if a single trial]. Sources: Liggins 1982; Harding & Crowther 2019; Crowley et al. 1990 (abstract);
 *  Chalmers 2016; NIH panel 1995 (abstract); Althabe et al. 2015; ACTION 2020; McGoldrick et al. 2020 (abstract). */
export const STEPS = [
  [1969, 'December 1969', 'The first woman enters the trial of Liggins and Howie in Auckland.', 0, 0],
  [1972, '1972', 'Their first report: 282 women. The *Lancet* had refused it for lack of general interest; *Pediatrics* printed it.', 1, 282],
  [1974, 'February 1974', 'The Auckland trial ends with 1,142 women. The Auckland line of the logo has 1,070 infants, not the 1972 report.', 1, 1142],
  [1981, '1981', 'Patricia Crowley makes the first synthesis, with four trials.', 4, 0],
  [1982, '1982', 'The logo’s date, according to Cochrane: what a forest plot would have shown then, “had a meta-analysis been carried out”.', 7, 0],
  [1990, '1990', 'Crowley, Chalmers and Keirse pool 12 trials with over 3,000 participants.', 12, 3000],
  [1992, '1992', 'David Mostyn draws the logo for the coming Cochrane Centre. In these years an estimated 10 to 20% of eligible women in the UK and the US get the drug.', 0, 0],
  [1995, '1994–95', 'A US consensus panel calls the treatment indicated “with few exceptions”. Use rises, later also repeated courses with little evidence.', 0, 0],
  [2006, '2006', 'The Cochrane review has 21 studies with 3,885 women.', 21, 3885],
  [2015, '2015', 'ACT is published: a programme to spread the drug in six countries. Deaths among all newborn infants were higher, not lower.', 0, 0],
  [2016, '2016', 'Iain Chalmers asks whether the logo needs a “health warning”.', 0, 0],
  [2020, '2020', 'ACTION-I finds fewer deaths in 29 hospitals of five countries. The Cochrane review has 27 studies, after taking out six that failed its checks for trustworthiness.', 27, 11272],
];
/** Share of eligible women who got the drug: [from year, to year, low %, high %, label, place]. Only what the sources state; ANZ 1980s is "the majority". */
export const USE = [
  { x: [1980, 1990], y: [50, 100], place: 'anz', open: true, tag: 'most', say: 'most eligible women in Australia and New Zealand' },
  { x: [1990, 1994], y: [10, 20], place: 'ukus', tag: '10–20%', say: 'an estimated 10 to 20% in the UK and the US' },
  { x: [2010, 2014], y: [0, 10], place: 'poor', open: true, tag: 'below 10%', say: 'less than 10% of women at risk in low-income countries' },
  { x: [2016, 2016], y: [89, 89], place: 'anz', say: '89% in Australia and New Zealand (babies born before 34 weeks and admitted to intensive care)' },
];
