// Partial quotients of pi and of ln 2 (400 each, from index 0). Our own computation: both ends of an integer
// enclosure at 1200 decimals were expanded, and only quotients common to both were kept. tests/wave-nt7d.test.mjs repeats it.
export const PI_CF = [3,7,15,1,292,1,1,1,2,1,3,1,14,2,1,1,2,2,2,2,1,84,2,1,1,15,3,13,1,4,2,6,6,99,1,2,2,6,3,5,1,1,6,8,1,7,1,2,3,7,1,2,1,1,12,1,1,1,3,1,1,8,1,1,2,1,6,1,1,5,2,2,3,1,2,4,4,16,1,161,45,1,22,1,2,2,1,4,1,2,24,1,2,1,3,1,2,1,1,10,2,5,4,1,2,2,8,1,5,2,2,26,1,4,1,1,8,2,42,2,1,7,3,3,1,1,7,2,4,9,7,2,3,1,57,1,18,1,9,19,1,2,18,1,3,7,30,1,1,1,3,3,3,1,2,8,1,1,2,1,15,1,2,13,1,2,1,4,1,12,1,1,3,3,28,1,10,3,2,20,1,1,1,1,4,1,1,1,5,3,2,1,6,1,4,1,120,2,1,1,3,1,23,1,15,1,3,7,1,16,1,2,1,21,2,1,1,2,9,1,6,4,127,14,5,1,3,13,7,9,1,1,1,1,1,5,4,1,1,3,1,1,29,3,1,1,2,2,1,3,1,1,1,3,1,1,10,3,1,3,1,2,1,12,1,4,1,1,1,1,7,1,1,2,1,11,3,1,7,1,4,1,48,16,1,4,5,2,1,1,4,3,1,2,3,1,2,2,1,2,5,20,1,1,5,4,1,436,8,1,2,2,1,1,1,1,1,5,1,2,1,3,6,11,4,3,1,1,1,2,5,4,6,9,1,5,1,5,15,1,11,24,4,4,5,2,1,4,1,6,1,1,1,4,3,2,2,1,1,2,1,58,5,1,2,1,2,1,1,2,2,7,1,15,1,4,8,1,1,4,2,1,1,1,3,1,1,1,2,1,1,1,1,1,9,1,4,3,15,1];
export const LN2_CF = [0,1,2,3,1,6,3,1,1,2,1,1,1,1,3,10,1,1,1,2,1,1,1,1,3,2,3,1,13,7,4,1,1,1,7,2,4,1,1,2,5,14,1,10,1,4,2,18,3,1,4,1,6,2,7,3,3,1,13,3,1,4,4,1,3,1,1,1,1,2,17,3,1,2,32,1,1,1,1,3,1,4,5,1,1,4,1,3,9,8,1,1,7,1,1,1,1,1,1,1,4,5,4,32,1,19,2,1,1,52,43,1,1,7,2,1,3,28,2,39,1,1,1,113,2,12,3,1,13,2,1,1,6,2,1,1,1,2,71,1,2,14,1,1,3,1,4,2,1,1,2,1,1,1,9,1,2,12,1,2,1,1,5,1,4,1,485,1,2,1,1,2,1,1,1,1,14,5,1,31,1,3,2,1,2,2,4,11,6,2,1,4,2,5,6,1,7,1,1,5,2,3,7,1,1,2,6,13,4,8,1,1,1,1,10,5,6,3,1,2,1,1,1,1,11,1,1,2,1,6,1,1,18,3,1,1,1,1,1,2,2,4,1,8,10,2,2,3,2,1,2,5,2,1,2,1,8,1,8,1,4,9,2,1,3,1,2,1,2,1,13,3,2,1,1,6,2,1,1,2,1,1,3,1,2,5,3,1,6,1,1,2,2,9,1,30,5,9,1,27,1,1,1,2,7,1,53,1,4,136,46,7,1,1,5,1,3,6,2,4,1,8,1,1,77,2,4,2,1,7,5,1,2,2,2,4,4,3,1,1,3,1,1,6,4,2,6,4,3,6,200,1,4,1,1,1,1,5,1,6,1,2,4,1,15,1,5,1,15,2,2,5,5,1,9,1,1,1,20,1,5,2,4,1,6,3,2,3,1,10,25,1,1,1,16,1,2,5,9,1];
// Exponents proved for approximation by fractions, with the year of the source. `kind`: 'exists' = the proof gives no constant,
// 'explicit' = constants are given. `open: true` = preprint or machine-checked claim of 2026 without a refereed paper that we found.
// From Evertse (Leiden notes 2019, ch. 6), Voutier (JTNB 2007), Moor and Rieck (2026, Table 1) and the pages named in the lesson.
export const DEGREE = [
  { year: 1844, who: 'Liouville', at: (d) => d, kind: 'explicit' },
  { year: 1909, who: 'Thue', at: (d) => d / 2 + 1, kind: 'exists' },
  { year: 1921, who: 'Siegel', at: (d) => 2 * Math.sqrt(d), kind: 'exists' },
  { year: 1949, who: 'Gelfond, Dyson', at: (d) => Math.sqrt(2 * d), kind: 'exists' },
  { year: 1955, who: 'Roth', at: () => 2, kind: 'exists' },
];
// Fel'dman 1971 (Evertse, Theorem 6.5): for every degree d >= 3 an exponent d - c with computable constants, c > 0 extremely small.
export const FELDMAN = 1971;
export const CUBE_ROOT_2 = [
  { year: 1964, who: 'Baker', at: 2.955 }, { year: 1986, who: 'Easton', at: 2.795 }, { year: 1990, who: 'Korobov', at: 2.5 },
  { year: 1997, who: 'Bennett', at: 2.45 }, { year: 2007, who: 'Voutier', at: 2.4325 },
];
// Upper bounds for mu(pi), for large denominators, rounded UP to four decimals (19.88999444..., 8.0160..., 7.6063..., 7.103205..., 7.101862...). Mahler proved
// 42 for all b >= 2 and remarked that 30 holds for large b (Moor and Rieck, note under Table 1). 6.0446 is stated as such in their Theorem 1.2.
export const PI_BOUNDS = [
  { year: 1953, who: 'Mahler', at: 30 }, { year: 1974, who: 'Mignotte', at: 20 }, { year: 1982, who: 'G. V. Chudnovsky', at: 19.89 },
  { year: 1993, who: 'Hata', at: 8.0161 }, { year: 2008, who: 'Salikhov', at: 7.6064 }, { year: 2020, who: 'Zeilberger and Zudilin', at: 7.1033 },
  { year: 2026, who: 'Bai', at: 7.1019, open: true }, { year: 2026, who: 'Moor and Rieck', at: 6.0446, open: true }, { year: 2026, who: 'OpenAI', at: 2, open: true },
];
// For every denominator b >= 2, not only for large ones.
export const PI_EXPLICIT = [{ year: 1953, who: 'Mahler', at: 42 }, { year: 1974, who: 'Mignotte', at: 20.6 }, { year: 2026, who: 'Moor and Rieck', at: 6.0455, open: true }];
