// Data for ANTHRO 1.8–1.11.
//
// ATLAS, RULES, YEARS, GROUPS and COUSINS are our own counts (24 December 2026), not records. They were made from the Ethnographic Atlas
// (G. P. Murdock et al. 1999, Ethnographic Atlas, World Cultures 10: 24–136) in D-PLACE (K. R. Kirby et al. 2016, PLOS ONE 11(7): e0158391), CC BY-NC 4.0,
// with areas and language families from Glottolog 5.4, CC BY 4.0. No record of the Atlas is shipped, except the few codes of the six societies in CARDS, quoted with their year and sources.
// Variables: EA040 = 7 (bovine animals the predominant kind kept), EA041 = 2 (milking more than sporadic), EA039 = 3 (animals drew ploughs before the contact period; code 2, well established later, counts as without: 22 societies),
// EA012 = 5 or 9 (couples live with or near the wife’s kin; neolocal and separate residence left out; avunculocal counts as elsewhere), EA043 (3 matrilineal, 1 patrilineal; all others together: bilateral, ambilineal, quasi-lineages, mixed and duolateral, that is, both kinds of descent group).

export const AREAS = ['Africa', 'Eurasia', 'North America', 'Papunesia', 'South America', 'Australia'];
/** Rows: the six areas, then societies whose language Glottolog places in more than one area. Each: with the trait [matrilineal, patrilineal, other], without it [the same]. */
export const ATLAS = {
  cattle: [[22, 211, 45, 50, 135, 21], [7, 74, 55, 2, 18, 20], [3, 1, 5, 32, 43, 188], [3, 3, 13, 19, 39, 59], [1, 2, 2, 5, 10, 64], [0, 0, 0, 2, 3, 7], [0, 1, 2, 0, 0, 1]],
  milk: [[19, 199, 32, 53, 147, 34], [1, 54, 52, 8, 38, 23], [0, 2, 2, 35, 42, 191], [0, 0, 1, 22, 42, 71], [1, 2, 1, 5, 10, 65], [0, 0, 0, 2, 3, 7], [0, 1, 3, 0, 0, 0]],
  plough: [[2, 24, 6, 70, 322, 60], [2, 54, 52, 7, 38, 23], [0, 0, 0, 35, 44, 193], [2, 3, 5, 20, 39, 67], [0, 0, 0, 6, 12, 66], [0, 0, 0, 2, 3, 7], [0, 1, 2, 0, 0, 1]],
  home: [[10, 0, 1, 64, 359, 67], [7, 0, 3, 1, 105, 59], [23, 0, 39, 13, 47, 149], [10, 0, 10, 11, 44, 65], [4, 2, 30, 2, 11, 32], [0, 0, 0, 2, 3, 7], [0, 0, 0, 0, 1, 1]],
};

/** Bovine animals against matrilineal descent, for several rules on which records may count: [both, cattle only, matrilineal only, neither]. */
export const RULES = [
  { key: 'all', name: 'all records', t: [36, 414, 110, 608] },
  { key: 'infer', name: 'no “infer…” in comment', t: [34, 407, 109, 600] },
  { key: 'clean', name: 'no comment on descent', t: [32, 384, 103, 532] },
  { key: 'old', name: 'described before 1900', t: [6, 52, 31, 260] },
  { key: 'mid', name: 'described 1900–1929', t: [15, 149, 51, 173] },
  { key: 'late', name: 'described from 1930', t: [15, 213, 28, 174] },
];
/** Focal years of the 1,291 societies: before 1800, then by decade from 1800 to 1960; 8 have no year. */
export const YEARS = { before: 39, none: 8, first: 1800, decades: [7, 0, 4, 6, 7, 44, 87, 66, 60, 47, 125, 112, 198, 173, 112, 175, 21] };
/** Six records as coded: cell of the cattle table (0 both, 1 cattle only, 2 matrilineal only, 3 neither); comment = the descent code has a comment of the coder. */
export const CARDS = [
  { name: 'Chewa', where: 'Africa', year: 1920, cell: 0, herd: 'cattle', herdNote: 'comment: goats and sheep are more numerous than cattle', descent: 'matrilineal', note: 'no comment on descent', src: 'Hodgson 1933, Read 1938, Bruwer 1949 and 1955, Richards 1950, Marwick 1952 and others' },
  { name: 'Plateau Tonga', where: 'Africa', year: 1940, cell: 0, herd: 'cattle', descent: 'matrilineal', note: 'no comment on descent', src: 'Allan and others 1948, Colson 1950 to 1960, Jaspan 1953' },
  { name: 'Fur', where: 'Africa', year: 1880, cell: 0, herd: 'cattle', descent: 'matrilineal', infer: true, note: 'comment: inferred from a marriage rule, from “the matrilocal rule of residence” and from a report of “totemism”. Yet the residence code says that spouses live apart', src: 'Tunisi 1845, Felkin 1885, MacMichael 1922, Beaton 1948, Barth 1967' },
  { name: 'Igala', where: 'Africa', year: 1920, cell: 1, herd: 'cattle', descent: 'patrilineal', infer: true, note: 'comment: “Inferential rather than attested”', src: 'Mockler-Ferryman 1892, Seton 1929, Clifford 1936, Forde and others 1955' },
  { name: 'Minangkabau', where: 'Papunesia', year: 1920, cell: 0, herd: 'cattle or water buffaloes', descent: 'matrilineal', note: 'no comment on descent', src: 'Willinck 1915, Loeb 1934, de Josselin de Jong 1952, Bachtiar 1967' },
  { name: 'Tikopia', where: 'Papunesia', year: 1930, cell: 3, herd: 'no large animals', descent: 'mixed', note: 'no comment on descent', src: 'Firth, six works from 1936 to 1960: one author' },
];

/** Language families by their 2 × 2 table [both, trait only, matrilineal only, neither, number of families with this table]; no names. The first row of each list is Atlantic-Congo. */
export const GROUPS = {
  cattle: [[16,109,44,102,1],[6,22,16,70,1],[0,61,6,30,1],[0,3,1,59,1],[0,48,3,2,1],[0,28,0,3,1],[0,0,10,21,1],[0,0,1,29,1],[1,23,0,1,1],[0,14,0,8,1],[0,0,0,21,1],[0,10,0,7,1],[0,0,0,17,1],[0,6,0,8,1],[2,9,0,3,1],[0,0,0,13,1],[0,6,0,6,1],[0,0,1,11,1],[1,1,2,8,1],[0,0,3,8,1],[1,8,0,1,1],[0,0,1,9,1],[0,0,0,10,1],[0,1,0,7,1],[0,0,1,7,1],[0,7,0,0,1],[0,0,1,6,1],[0,6,0,0,1],[1,0,1,4,1],[0,4,0,1,1],[0,5,0,0,1],[0,0,1,4,3],[0,4,0,0,1],[0,3,0,1,1],[0,0,0,4,4],[2,0,2,0,1],[1,2,0,0,1],[0,3,0,0,1],[0,0,0,3,6],[0,0,2,1,1],[0,1,0,1,2],[1,1,0,0,1],[0,2,0,0,6],[0,0,0,2,10],[0,0,2,0,1],[0,0,1,1,1],[0,0,0,1,65],[0,1,0,0,16],[1,0,0,0,4],[0,0,1,0,9]],
  home: [[10,1,57,222,1],[12,10,9,88,1],[0,0,5,92,1],[1,20,0,40,1],[2,0,1,42,1],[0,0,0,32,1],[5,7,5,14,1],[1,3,0,26,1],[1,1,0,26,1],[0,0,0,22,1],[0,0,0,21,1],[0,0,0,16,1],[0,0,0,15,1],[0,0,0,14,1],[0,9,0,5,1],[2,1,0,10,1],[0,0,1,11,1],[2,2,1,7,1],[0,0,0,11,2],[2,0,1,8,1],[1,0,0,9,1],[0,5,0,5,1],[0,0,0,9,1],[0,0,0,8,1],[0,0,1,7,1],[0,0,0,7,2],[0,0,0,6,1],[1,3,0,2,1],[0,0,0,5,2],[0,0,1,4,1],[1,4,0,0,1],[2,0,3,0,1],[1,2,0,2,1],[0,0,0,4,3],[0,1,0,3,3],[4,0,0,0,1],[0,0,0,3,4],[0,1,0,2,2],[2,1,0,0,1],[0,0,1,1,1],[0,0,0,2,16],[1,0,0,1,2],[0,2,0,0,1],[0,1,0,1,1],[0,0,0,1,68],[0,0,1,0,7],[0,1,0,0,8],[1,0,0,0,2]],
};
/** Societies coded for cousin marriage (EA023, 1,042 with a code): 406 allow marriage with at least one kind of first cousin, 117 of them with any; 636 forbid all first cousins. */
export const COUSINS = { coded: 1042, some: 406, any: 117, none: 636 };

/** Our own simulation of the map of 1.9: % of 6,000 pairs of unrelated customs that pass the 5% line, for 0, 2, … 40 rounds of borrowing: [all 900 societies, one per family, places far apart]. */
export const MAP_ALARMS = {
  kin: [[50.1,5.5,5.2],[32.5,5.5,5.6],[32.6,6.4,4.8],[33.5,6.9,5.3],[35.5,7,4.9],[37.6,8,5.4],[38.2,7.5,5.3],[40.4,8,4.8],[41.8,8,4.8],[43.5,8.8,5.6],[44.8,8.8,5.1],[46.8,9.9,5.5],[46.5,10.1,5.6],[46.4,10.2,5.4],[47.8,10.7,5.9],[48.3,10.9,6],[48.6,10.8,5.2],[49.6,11.7,5.6],[51.3,12.9,6],[52.8,12.5,6.1],[51.9,12.1,5.6]],
  own: [[5.3,5.4,4.8],[11.3,5.8,5.1],[17.9,5.5,5.6],[22.2,5.5,5.1],[27.3,6,5],[29.4,6.4,5.8],[32.1,6.2,5.5],[34.6,7,5.1],[36.3,7.6,5.3],[37,7.7,5.5],[40,8.4,5.4],[41.5,9,5.2],[43.4,9.3,5.8],[43.8,9.6,5.3],[43.8,9.3,5.7],[46.7,10.1,5.6],[46.4,10.1,5.8],[47.9,10.8,5.4],[50,11.6,5.4],[49.3,11,5.2],[50.4,11,5.2]],
};

/** E. B. Tylor 1889, pp. 246–251, public domain: peoples by residence, and in Fig. 2 by avoidance [husband avoids the wife’s family, mutual, wife avoids the husband’s family]. */
export const TYLOR = { listed: 350, stages: [
  { key: 'W', name: 'with the wife’s family', n: 65, avoid: [14, 0, 0] },
  { key: 'R', name: 'removal later', n: 76, avoid: [22, 5, 5] },
  { key: 'H', name: 'in the husband’s home', n: 141, avoid: [9, 3, 8] } ] };
