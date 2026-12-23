// Data of MACRO 7.12 to 7.14. Facts typed or computed from the sources named above each block; nothing here is a copied file.
/** 7.12. [year, Q at the end of that year, private nonresidential fixed investment of the NEXT year / private nonresidential fixed capital at the start of that year].
 *  Q = (equity + liabilities − financial assets − inventories) / (nonfinancial assets − inventories), US nonfinancial corporations: formula of Gutiérrez & Philippon (2017), eq. 2.
 *  Own calculation from the Financial Accounts of the United States, Z.1 (Board of Governors of the Federal Reserve System) and the national accounts (US Bureau of Economic Analysis), read through FRED,
 *  series NCBEILQ027S, TLBSNNCB, TFAABSNNCB, IABSNNCB, TTAABSNNCB, PNFI, K1NTOTL1ES000; vintage of late 2026. Investment covers all private business, Q only nonfinancial corporations. */
export const US_Q = [[1945,0.4732,null],[1946,0.4385,0.11526],[1947,0.3685,0.10869],[1948,0.3317,0.09243],[1949,0.3535,0.10118],[1950,0.4122,0.10179],[1951,0.4838,0.0953],[1952,0.4415,0.10035],[1953,0.4091,0.09552],[1954,0.6699,0.10451],[1955,0.8526,0.10884],[1956,0.8726,0.10503],[1957,0.7317,0.08969],[1958,1.0268,0.09635],[1959,1.1251,0.09825],[1960,1.1211,0.09644],[1961,1.3447,0.10132],[1962,1.2742,0.1034],[1963,1.2976,0.11102],[1964,1.3597,0.12365],[1965,1.3766,0.13152],[1966,1.1765,0.12335],[1967,1.3037,0.12359],[1968,1.3549,0.12529],[1969,1.0921,0.11806],[1970,1.0072,0.11227],[1971,1.0164,0.115],[1972,1.0671,0.12465],[1973,0.7846,0.12243],[1974,0.4468,0.1039],[1975,0.5848,0.10528],[1976,0.5764,0.11361],[1977,0.4721,0.12421],[1978,0.4178,0.13025],[1979,0.4025,0.12279],[1980,0.4424,0.12445],[1981,0.3763,0.11281],[1982,0.3941,0.10506],[1983,0.4207,0.11894],[1984,0.3936,0.12056],[1985,0.4292,0.11398],[1986,0.4706,0.10979],[1987,0.4652,0.11189],[1988,0.4825,0.11345],[1989,0.5528,0.11034],[1990,0.5548,0.10233],[1991,0.729,0.10244],[1992,0.8597,0.10674],[1993,0.88,0.11085],[1994,0.8006,0.11631],[1995,0.9521,0.11958],[1996,0.9821,0.12555],[1997,1.073,0.12963],[1998,1.2493,0.13342],[1999,1.4931,0.13811],[2000,1.1316,0.12578],[2001,1.0761,0.11099],[2002,0.8254,0.10906],[2003,0.9622,0.11254],[2004,0.9291,0.11454],[2005,0.8503,0.11626],[2006,0.8332,0.11664],[2007,0.8084,0.11281],[2008,0.7205,0.08997],[2009,0.9557,0.09515],[2010,1.1174,0.1021],[2011,1.1127,0.10837],[2012,1.1852,0.10996],[2013,1.3552,0.11527],[2014,1.4457,0.11386],[2015,1.3615,0.11243],[2016,1.3601,0.11489],[2017,1.4058,0.11869],[2018,1.3313,0.11867],[2019,1.4931,0.10874],[2020,1.7801,0.11436],[2021,1.9087,0.11599],[2022,1.4703,0.11507],[2023,1.7789,0.11766],[2024,2.1356,0.12161],[2025,2.2528,null]];
/** 7.14. United States, 1929–1939. gdp, c (consumption), i (gross private domestic investment), g (government consumption and investment): billions of current dollars; deflator 2017 = 100; real: billions of chained 2017 dollars
 *  (US Bureau of Economic Analysis, vintage of late 2026, read through FRED: GDPA, PCECA, GPDIA, GCEA, A191RD3A086NBEA, GDPCA). cpi: 1982–84 = 100, mean of the months (US Bureau of Labor Statistics, CPIAUCNS).
 *  unemployment: % of the civilian labour force, series D 86 (US Bureau of Labor Statistics, printed in Historical Statistics of the United States, 1975, p. 135).
 *  money: deposits adjusted and currency outside banks, millions of dollars, end of June or of December; demandJune: demand deposits and currency; cash: currency outside banks, end of June (Banking and Monetary Statistics 1914–1941, Board of Governors, 1943, Table 9).
 *  suspensions: commercial banks suspended; suspendedDeposits: their deposits, millions of dollars (same book, Table 66). The 1933 count is not comparable with the other years. */
export const US = {
  year: [1929,1930,1931,1932,1933,1934,1935,1936,1937,1938,1939],
  gdp: [104.556,92.16,77.391,59.522,57.154,66.8,74.241,84.83,93.003,87.352,93.437],
  c: [77.382,70.136,60.672,48.714,45.945,51.461,55.932,62.188,66.839,64.272,67.209],
  i: [17.17,11.428,6.549,1.819,2.276,4.296,7.37,9.391,12.967,7.944,10.229],
  g: [9.622,10.273,10.169,8.946,8.875,10.721,11.151,13.398,13.119,14.17,15.165],
  deflator: [8.778,8.457,7.587,6.7,6.514,6.871,7.012,7.097,7.402,7.19,7.12],
  real: [1191.124,1089.785,1019.977,888.414,877.431,972.263,1058.836,1195.251,1256.503,1214.869,1312.365],
  cpi: [17.158,16.7,15.208,13.642,12.933,13.383,13.725,13.867,14.383,14.092,13.908],
  unemployment: [3.2,8.7,15.9,23.6,24.9,21.7,20.1,16.9,14.3,19.0,17.2],
  moneyJune: [55171,54389,52883,45415,41680,45961,49881,55052,57258,56565,60943],
  moneyDec: [54713,53553,48325,45362,42548,47985,52182,57351,56639,58955,64099],
  demandJune: [26179,25075,23483,20241,19172,21353,25216,29002,30687,29730,33360],
  cash: [3639,3369,3651,4616,4761,4659,4783,5222,5489,5417,6005],
  suspensions: [659,1350,2293,1453,4000,57,34,44,59,54,42],
  suspendedDeposits: [230.6,837.1,1690.2,706.2,3596.7,36.9,10.0,11.3,19.7,10.5,35.0],
};
/** 7.14. GDP per head, 2011 dollars, 1929–1938: Maddison Project Database 2023 (Bolt & van Zanden), doi 10.34894/INZBF2, CC BY 4.0. Original papers for these years are named in the lesson.
 *  group: when the country left gold, in the rounded groups of Bernanke's speech of 2 March 2004; 'none': that speech does not place it. */
export const WORLD = [
  { name: 'Britain', group: 'early', perHead: [8772,8673,8190,8206,8411,8939,9244,9620,9911,9988] },
  { name: 'Sweden', group: 'early', perHead: [6476,6755,6582,6325,6429,6845,7160,7396,7579,7812] },
  { name: 'Japan', group: 'early', perHead: [3665.1,3334.1,3320.8,3529.3,3786.8,3755.7,3825.3,3985.5,4074.9,4256.8] },
  { name: 'United States', group: 'middle', perHead: [11954.2,10695.0,9931.0,8380.5,8048.2,8667.1,9680.8,10568.0,11295.1,10526.1] },
  { name: 'France', group: 'late', perHead: [7508,7224,6751,6311,6757,6682,6513,6765,7152,7119] },
  { name: 'Belgium', group: 'late', perHead: [8056,7936,7747,7343,7461,7371,7801,7831,7908,7702] },
  { name: 'Germany', group: 'none', perHead: [6457,6333,5821,5359,5668,6150,6567,7095,7468,7960] },
  { name: 'Netherlands', group: 'none', perHead: [9068,8931,8265,8026,7900,7659,7857,8273,8660,8368] },
];
/** 7.13. OWN estimates from the public data file of Ramey & Zubairy (2018), US quarters 1889–2015, method of their eq. 3 with 4 lags; the file itself is not shipped.
 *  y, g: change of GDP and of government spending, % of trend GDP, in the quarters 1–20 after a shock of 1% of trend GDP; m: cumulative multiplier (one-step instrumental variables), up to the same quarter. */
export const RESPONSE = {"news":{"y":[0.051,0.0747,0.1069,0.1134,0.1612,0.1945,0.221,0.2035,0.2295,0.2759,0.2938,0.2884,0.2563,0.2282,0.2084,0.1682,0.1251,0.0967,0.0888,0.0802],"g":[0.039,0.0796,0.156,0.2157,0.2556,0.2917,0.3257,0.3349,0.3299,0.3453,0.3533,0.3657,0.35,0.3203,0.2995,0.2585,0.1993,0.1352,0.097,0.0613],"m":[1.3065,1.0599,0.8469,0.7057,0.6801,0.6765,0.6772,0.6637,0.669,0.688,0.7065,0.7163,0.7193,0.7189,0.7173,0.7134,0.7096,0.7098,0.7153,0.723]},"surprise":{"y":[0.1793,0.4138,0.5942,0.5579,0.7389,1.1029,1.1567,1.1585,1.221,1.0437,1.0243,1.0155,0.8936,0.7961,0.6866,0.4322,0.2607,0.1657,0.0947,0.1251],"g":[1.0,1.6653,1.9615,2.2512,2.2442,2.059,2.1252,2.0752,1.8454,1.8187,1.7598,1.6665,1.6139,1.4227,1.0879,0.8981,0.8205,0.7316,0.6864,0.6656],"m":[0.1793,0.2225,0.2566,0.2536,0.2722,0.3209,0.3565,0.3835,0.4134,0.4287,0.4417,0.4541,0.4609,0.4665,0.4731,0.4736,0.469,0.463,0.4556,0.4492]}};
/** 7.13. Same source and method, two states. Keys: shock, quarters added up (8 or 16), w (all quarters) or x (war quarters 1941q3–1945q4 left out).
 *  Rows: [multiplier in the state, standard error, multiplier outside it, standard error, t value of the difference, starting quarters in the state, starting quarters outside]; only quarters that enter the regression count, so the last 7 (or 15) quarters of the file, whose sums cannot be formed, are out; SLACK rows start with the unemployment limit in %. */
export const ZERO = {"news8w":[0.7708,0.1217,0.6291,0.1707,0.6671,97,396],"news16w":[0.7709,0.073,0.7746,0.3649,-0.0098,89,396],"news8x":[1.4031,0.1565,0.6291,0.1707,3.3559,68,396],"news16x":[0.9772,0.0795,0.7746,0.3649,0.5589,52,396],"surprise8w":[0.639,0.0445,0.1001,0.1233,4.0995,97,400],"surprise16w":[0.713,0.0406,0.1238,0.1209,4.6007,89,400],"surprise8x":[1.0802,0.6916,0.1001,0.1233,1.3836,68,400],"surprise16x":[0.8398,0.5121,0.1238,0.1209,1.3508,52,400]};
export const SLACK = {"news8w":[[5.0,0.537,0.0861,0.6411,0.3513,-0.273,317,176],[5.5,0.5252,0.0831,0.6446,0.1513,-0.6536,271,222],[6.0,0.5081,0.0964,0.6881,0.1386,-0.9935,209,284],[6.5,0.6029,0.116,0.5949,0.0917,0.0517,180,313],[7.0,0.9091,0.2089,0.6132,0.0848,1.2247,156,337],[7.5,0.7709,0.2439,0.6156,0.0958,0.5798,122,371],[8.0,0.7967,0.2407,0.602,0.0926,0.7444,105,388],[8.5,0.6978,0.2302,0.6013,0.0923,0.3901,89,404],[9.0,0.7613,0.2768,0.5879,0.0625,0.6087,79,414],[9.5,0.8758,0.2875,0.5875,0.0602,0.9821,60,433],[10.0,0.8403,0.3593,0.5832,0.06,0.7082,51,442]],"news16w":[[5.0,0.5979,0.0666,0.7295,0.3517,-0.3577,309,176],[5.5,0.5868,0.0643,0.7801,0.1733,-1.0099,263,222],[6.0,0.6265,0.0619,0.7321,0.1255,-0.7689,201,284],[6.5,0.682,0.0551,0.6683,0.1248,0.0958,172,313],[7.0,0.8572,0.1297,0.6898,0.1016,0.9884,149,336],[7.5,0.7197,0.1127,0.6824,0.1173,0.2445,116,369],[8.0,0.7596,0.1076,0.6523,0.1175,0.7387,102,383],[8.5,0.7391,0.1134,0.6394,0.1087,0.7217,89,396],[9.0,0.6923,0.0821,0.6439,0.0625,0.434,79,406],[9.5,0.7371,0.0779,0.6403,0.0595,0.9835,60,425],[10.0,0.7354,0.0989,0.6367,0.0576,0.8668,51,434]],"surprise8w":[[5.0,0.584,0.1236,0.2909,0.1182,1.6974,317,180],[5.5,0.6059,0.1166,0.2836,0.1153,2.0143,271,226],[6.0,0.6191,0.1276,0.307,0.1085,1.9344,209,288],[6.5,0.6803,0.1357,0.3038,0.0931,2.2925,180,317],[7.0,0.6209,0.1316,0.3564,0.0929,1.6232,156,341],[7.5,0.6429,0.1443,0.3565,0.0934,1.6436,122,375],[8.0,0.6391,0.1356,0.3554,0.0934,1.7263,105,392],[8.5,0.6163,0.1552,0.3534,0.0932,1.436,89,408],[9.0,0.5999,0.2082,0.3608,0.0904,1.0256,79,418],[9.5,0.675,0.2428,0.3435,0.0889,1.23,60,437],[10.0,0.6579,0.2584,0.3449,0.0882,1.1232,51,446]],"surprise16w":[[5.0,0.6836,0.0921,0.3827,0.1209,2.0887,309,180],[5.5,0.6973,0.0911,0.3795,0.1222,2.286,263,226],[6.0,0.7168,0.1008,0.3863,0.1064,2.5488,201,288],[6.5,0.771,0.0935,0.3478,0.1012,3.2222,172,317],[7.0,0.7011,0.0833,0.4343,0.1123,1.7814,149,340],[7.5,0.6988,0.0882,0.4367,0.1106,1.753,116,373],[8.0,0.6897,0.0953,0.4326,0.111,1.741,102,387],[8.5,0.6644,0.1047,0.4276,0.1105,1.5679,89,400],[9.0,0.6461,0.1352,0.4402,0.1063,1.1807,79,410],[9.5,0.673,0.1616,0.4166,0.1026,1.3166,60,429],[10.0,0.6684,0.1858,0.4181,0.1016,1.1943,51,438]]};
/** 7.13. Printed by Ramey & Zubairy (2018), manuscript, Tables 1, 3 and 5: p-values for "no difference between the states", [robust to serial correlation (HAC), Anderson–Rubin]. */
export const PRINTED = {
  slack: { news8: [0.954, 0.954], news16: [0.924, 0.924], surprise8: [0.005, 0.07], surprise16: [0.001, 0.031] },
  zero: { news8w: [0.429, 0.504], news16w: [0.992, 0.992], surprise8w: [0, 0.066], surprise16w: [0, 0.062], news8x: [0, 0.263], news16x: [0.585, 0.637], surprise8x: [0.197, 0.301], surprise16x: [0.228, 0.416] },
};
/** 7.13. Auerbach & Gorodnichenko (2012), Table 1: [estimate, standard error]; peak = largest response within 20 quarters, sum = all output over all spending in 20 quarters. */
export const REGIMES = {
  total: { peak: { recession: [2.48, 0.28], expansion: [0.57, 0.12], linear: [1, 0.32] }, sum: { recession: [2.24, 0.24], expansion: [-0.33, 0.2], linear: [0.57, 0.25] } },
  defence: { peak: { recession: [3.56, 0.74], expansion: [0.8, 0.22], linear: [1.16, 0.52] }, sum: { recession: [1.67, 0.72], expansion: [-0.43, 0.24], linear: [-0.21, 0.27] } },
  civil: { peak: { recession: [1.12, 0.27], expansion: [1.26, 0.14], linear: [1.17, 0.19] }, sum: { recession: [1.09, 0.31], expansion: [1.03, 0.15], linear: [1.58, 0.18] } },
};
/** 7.13. Published estimates. kind: sum (nation, all output over all spending), peak (nation, largest output over first spending), relative (one region against another), range (printed without an interval, or a spread of studies). */
export const ESTIMATES = [
  { kind: 'sum', name: 'war news, 2 years', est: 0.66, se: 0.067, say: 'Ramey and Zubairy (2018), United States 1889–2015: all extra output over all extra spending in two years, after news of coming wars' },
  { kind: 'sum', name: 'spending surprise, 2 years', est: 0.38, se: 0.111, say: 'Ramey and Zubairy (2018), same quarters and definition, but the shock is spending that its own past does not predict' },
  { kind: 'sum', name: 'spending surprise, 5 years', est: 0.57, se: 0.25, say: 'Auerbach and Gorodnichenko (2012), United States after 1945, model without regimes: all output over all spending in five years' },
  { kind: 'peak', name: 'the same study, peak', est: 1, se: 0.32, say: 'Auerbach and Gorodnichenko (2012), the same model as the row above, but the largest output response over the first change of spending' },
  { kind: 'relative', name: 'US states, 2 years', est: 1.43, se: 0.36, say: 'Nakamura and Steinsson (2014), 1966–2006: how much more output grows in a state that gets more military orders than others' },
  { kind: 'relative', name: 'US regions, 2 years', est: 1.85, se: 0.58, say: 'Nakamura and Steinsson (2014), ten regions instead of states. The authors warn that this 95% interval really covers about 90%' },
  { kind: 'relative', name: 'review of regions', est: 1.8, say: 'Chodorow-Reich (2019), a preferred value after reviewing regional studies. The abstract, all we read, prints no interval' },
  { kind: 'range', name: 'defence spending, 2 years', lo: 0.6, hi: 0.7, say: 'Barro and Redlick (2011), temporary defence spending at given tax rates, abstract: 0.6–0.7 over two years, 0.4–0.5 in the first' },
  { kind: 'range', name: 'news, several series', lo: 0.6, hi: 1.1, say: 'Ramey (2011), several measures of news about spending, abstract: 0.6 to 1.1' },
  { kind: 'range', name: 'survey of averages', lo: 0.6, hi: 1, say: 'Ramey (2019), a survey: most averages over long samples lie between 0.6 and 0.8, “or perhaps up to 1”' },
  { kind: 'range', name: '1063 published values', lo: 0.08, hi: 1.62, mid: 0.85, spread: true, say: 'Gechert (2013), 104 studies, model simulations included: mean 0.85, standard deviation 0.77. The bar is one standard deviation each way, a spread of values and no confidence interval' },
];
/** 7.13. Nakamura & Steinsson (2014), Table 7, first three rows: one model economy, [monetary policy, multiplier of the nation, relative multiplier]. */
export const ONE_MODEL = [['fights inflation', 0.12, 1.42], ['fixed real rate', 7, 1.42], ['fixed nominal rate', Infinity, 1.42]];
