// Data for Big History 7.3, 7.4 and 7.6. English population and wages are imported from ch06.data.shared.js, not copied here.

// Years of armed internal conflict in England and Wales, [first, last], 1214–1746, from two files by Peter Brecke, the Conflict Catalog
// (from 1400) and Pre-1400 European Conflicts: every row listed as a conflict within England, touching rows joined. Left out: rows placed in
// Scotland, Ireland or the colonies, wars abroad, and two rows without fighting (1290, expulsion of the Jews; 1391, coup of Richard II).
// 1715–16 and 1745–46 are filed under Scotland and kept because these risings reached England; 1648–51 follows the row's name, not its coded end (1648).
export const CONFLICT = [[1214,1216],[1222,1222],[1235,1235],[1263,1267],[1284,1284],[1287,1287],[1294,1295],[1315,1316],[1320,1322],[1326,1327],[1330,1330],[1381,1381],[1387,1388],[1397,1399],[1400,1400],[1402,1409],[1413,1413],[1450,1450],[1455,1485],[1486,1487],[1495,1497],[1536,1537],[1549,1550],[1554,1554],[1569,1570],[1587,1587],[1589,1589],[1601,1601],[1605,1605],[1607,1607],[1628,1631],[1642,1646],[1648,1651],[1655,1655],[1661,1661],[1685,1685],[1688,1689],[1715,1716],[1745,1746]];
// The Wars of the Roses, one span 1455–85 above, by Brecke's separate rows for the fighting.
export const ROSES = [[1455, 1455], [1459, 1461], [1464, 1464], [1469, 1471], [1483, 1483], [1485, 1485]];

// Index of internal war in China per decade, first value for the decade plotted at 220 BCE, last at 1930 CE. After J. S. Lee (1931),
// read from the drawn curve in Turchin 2012, figure 2: an index, not a count, and dated to within about a decade.
export const CHINA_WAR = { start: -220, step: 10, index: [0,0,15.9,4.8,2.1,2.7,0,5.2,0,0,0,0,0,0,0,0,0,0,0,0,0,1.1,0,1.1,1.6,33.8,6.5,0,0,0,0,0,0,0,0,0,1.1,6.9,7.4,1.1,1.1,17,21.8,11.2,15.9,7.4,6.4,3.7,5.3,1.6,1.1,1.1,0.5,15.9,11.7,10.6,3.8,8,7.4,6.9,8,14.3,19.6,10.1,9,12.7,3.7,6.9,2.7,4.8,4.8,3.3,11.2,9,4.3,15.8,8.1,13.8,4.2,3.2,4.8,3.7,0.5,5.5,23.3,2.7,0,0,0,0,0,1.1,1.1,1.1,0,0,0,8,13.3,1.7,12.7,1.1,0,1.1,1.6,1.1,1.1,1.6,3.8,11.8,19.1,18.6,17,10.6,5.3,4.8,9.5,1.1,4.2,4.8,4.2,3.2,3.2,1.1,0.5,2.1,3.7,2.1,1.6,3.2,2.1,1.1,2.1,7.4,15.9,21.8,10.5,0.1,4.8,1.6,0,0,1.1,10.6,12.2,13.3,7.3,2.8,9.8,25.4,15.7,4.2,2.7,2.1,1.1,1.1,3.7,5.3,22.1,12.8,32.7,1.6,5.4,14.3,0,1.1,1.1,1.6,3.7,2.1,1.1,0,1.2,4.8,3.7,2.1,1.6,2.7,2.7,3.7,1.6,4.8,2.1,2.7,3.7,5.3,17.5,25.9,12.6,2.7,11.6,3.7,0.5,0,0,1.1,1.6,1.6,1.6,5.3,2.1,2.7,2.1,5.8,3.2,2.1,1.1,16.9,13.3,9,3.7,0.5,2.7,4.2,13.3,27.0] };

// Lethal political violence in the United States, one number per year, 1780–2009: events, those of them classed as lynchings, and deaths.
// Counted from the replication file of Turchin 2012 (codes X and D dropped). The 2010 entries are left out so that the record divides into 46 five-year steps.
export const USA = { start: 1780,
  events: [0,0,1,0,6,0,0,4,1,0,0,1,0,0,5,0,0,2,0,1,0,0,1,1,1,0,2,0,0,0,0,0,1,1,0,0,0,0,0,1,0,0,0,0,0,3,0,1,3,4,1,2,0,3,7,10,3,2,5,2,3,4,2,0,5,1,0,1,0,6,6,7,5,8,10,10,17,24,7,2,2,7,6,19,8,7,11,12,71,31,41,30,5,3,24,16,17,11,2,9,8,6,8,7,7,14,15,11,11,11,6,7,13,11,20,5,7,10,32,8,21,8,5,15,8,3,11,5,13,8,25,9,6,22,4,20,16,25,35,56,17,7,11,11,4,8,4,7,1,12,17,11,5,2,19,5,4,4,2,0,0,3,8,5,2,2,7,4,0,1,0,2,3,2,3,2,0,1,2,4,2,1,3,5,8,5,9,13,23,10,8,5,3,5,9,2,4,3,6,2,9,6,4,3,3,6,7,4,6,5,2,3,5,8,6,10,6,7,11,10,6,2,14,3,3,5,9,5,11,24],
  lynch: [0,0,1,0,2,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,5,2,1,0,0,0,2,0,0,1,0,0,0,0,0,1,4,1,1,0,1,2,15,2,1,1,4,1,6,2,0,4,0,22,14,16,15,2,1,5,5,6,2,1,6,4,3,5,4,2,8,4,4,5,4,2,1,4,6,4,1,3,4,21,3,6,3,3,5,4,0,3,0,9,7,5,5,1,2,1,12,5,11,29,13,6,2,1,3,0,5,3,0,0,0,12,8,0,0,1,1,1,1,2,0,0,0,5,0,0,1,3,1,0,0,0,0,0,0,0,1,0,0,0,2,0,0,0,0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1],
  deaths: [0,0,1,0,9,0,0,18,3,0,0,1,0,0,7,0,0,2,0,1,0,0,1,2,3,0,3,0,0,0,0,0,2,1,0,0,0,0,0,1,0,0,0,0,0,3,0,1,3,4,1,9,0,8,26,22,5,2,36,5,5,12,4,0,38,1,0,1,0,39,15,12,7,17,25,31,57,159,23,9,31,33,13,1066,20,27,113,28,1055,89,123,175,17,110,121,94,147,85,2,17,15,20,23,17,67,78,73,116,47,48,10,61,37,30,55,14,15,57,192,20,54,16,8,29,26,9,54,11,33,21,99,24,17,59,229,37,49,99,69,397,35,299,37,22,21,12,9,67,8,73,340,15,10,3,48,9,6,16,2,0,0,6,11,45,2,3,16,14,0,13,0,4,5,3,6,2,0,1,12,10,2,5,4,11,61,40,45,89,80,20,21,60,10,21,27,2,6,9,15,7,114,10,13,9,23,24,27,51,14,18,3,30,68,123,30,193,18,22,30,54,28,7,48,6,13,30,23,22,45,94] };

// The Seshat tables behind 7.6 carry a non-commercial licence, so none of their rows is stored here: only totals and results that we calculated from them.
// 874 region-centuries (30 regions, 26 with any known value) with belief in moralising gods, [present, absent, unknown], for polities below and above one million people.
export const SESHAT = {
  coded2018: { below: [73, 7, 502], above: [259, 2, 31] }, coded2020: { below: [84, 498, 0], above: [270, 22, 0] },
  // logistic fits: chance that belief is coded present = 1/(1 + exp(−a − b·SC)), SC the complexity score from 0 to 1;
  // lo and hi: 95% interval at SC = 0.1, 0.2, …, 0.9 from drawing whole regions 2,000 times
  fits: {
    absent: { ab: [-6.33, 10.43], lo: [0, 0, 0.01, 0.03, 0.1, 0.3, 0.58, 0.78, 0.9], hi: [0.02, 0.05, 0.11, 0.23, 0.44, 0.69, 0.87, 0.96, 0.99] },
    drop: { ab: [-0.5, 6.47], lo: [0.03, 0.1, 0.27, 0.55, 0.8, 0.91, 0.95, 0.97, 0.98], hi: [0.94, 0.97, 0.98, 0.99, 1, 1, 1, 1, 1] },
    present: { ab: [4.23, 0.74], lo: [0.96, 0.97, 0.97, 0.97, 0.97, 0.97, 0.97, 0.97, 0.97], hi: [1, 1, 1, 1, 1, 1, 1, 1, 1] },
    later: { ab: [-8.65, 14.87], lo: [0, 0, 0, 0.01, 0.06, 0.35, 0.77, 0.93, 0.98], hi: [0.01, 0.02, 0.06, 0.18, 0.44, 0.76, 0.94, 0.99, 1] },
  },
  // [centuries by which the first record is moved back, mean rise of the score per century before, after, regions rising faster before] in the same 12 regions
  timing: [[0, 0.062, 0.009, 10], [1, 0.028, 0.048, 6], [2, 0.029, 0.041, 6], [3, 0.022, 0.044, 4], [5, 0.013, 0.04, 2]],
};
// Effect on complexity one century later of one standard deviation more of each predictor: [estimate, 95% interval from, to], clustered by region.
// Our regressions on the Seshat Equinox tables (2022); complexity now and its square are always included. Order: farm yield, military technology, iron and cavalry, moralising religion.
// Keys: alone | three (first three together) | four; then a = all rows, n = only rows that are not copies of the century before; then 0 or 1 for a separate level for every century.
export const EFFECTS = {
  'alone a0': [[0.065, 0.034, 0.096], [0.123, 0.067, 0.178], [0.135, 0.097, 0.173], [0.118, 0.021, 0.216]],
  'three a0': [[0.06, 0.017, 0.104], [0.062, 0.01, 0.113], [0.115, 0.08, 0.15], null],
  'four a0': [[0.064, 0.012, 0.116], [0.075, -0.018, 0.168], [0.122, 0.071, 0.173], [0.005, -0.099, 0.109]],
  'alone n0': [[0.058, -0.006, 0.121], [0.199, 0.09, 0.308], [0.221, 0.135, 0.308], [0.135, -0.004, 0.274]],
  'three n0': [[0.065, -0.023, 0.152], [0.078, -0.036, 0.191], [0.194, 0.102, 0.286], null],
  'four n0': [[0.051, -0.026, 0.129], [0.137, -0.009, 0.282], [0.133, 0.041, 0.226], [0.013, -0.131, 0.156]],
  'alone a1': [[0.029, -0.006, 0.064], [0.085, 0.037, 0.134], [0.103, 0.061, 0.144], [0.083, -0.022, 0.189]],
  'three a1': [[0.046, -0.001, 0.094], [0.048, -0.002, 0.097], [0.099, 0.057, 0.141], null],
  'four a1': [[0.046, -0.011, 0.103], [0.055, -0.031, 0.14], [0.109, 0.04, 0.178], [0.012, -0.1, 0.123]],
  'alone n1': [[0.019, -0.049, 0.087], [0.167, 0.065, 0.268], [0.209, 0.1, 0.318], [0.102, -0.048, 0.253]],
  'three n1': [[0.052, -0.038, 0.143], [0.066, -0.064, 0.196], [0.193, 0.057, 0.329], null],
  'four n1': [[0.046, -0.039, 0.132], [0.129, -0.019, 0.277], [0.156, 0.01, 0.303], [0.007, -0.15, 0.164]],
};
