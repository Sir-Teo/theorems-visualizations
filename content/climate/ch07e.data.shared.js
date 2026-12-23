// Data for CLIMATE 7.12 and 7.13.
/* MacDougall et al. (2020), Biogeosciences 17, 2987, Table 5 (CC BY 4.0): warming (°C) relative to the year emissions stopped, after 1000 PgC;
   20-year means centred on the 25th, 50th and 90th year. Rows: model, ZEC25, ZEC50, ZEC90. Sorted here by ZEC50. */
export const ZEC = [
  ['P. GENIE', -0.19, -0.36, -0.71],
  ['NorESM', -0.27, -0.33, -0.32],
  ['CESM2', -0.11, -0.31, -0.34],
  ['GFDL', -0.18, -0.27, -0.19],
  ['MPI-ESM', -0.22, -0.27, -0.37],
  ['CanESM5', -0.04, -0.13, -0.17],
  ['MIROC-ES2L', -0.02, -0.08, -0.21],
  ['CLIMBER', 0, -0.07, -0.14],
  ['MIROC-lite', -0.02, -0.06, -0.09],
  ['LOVECLIM', -0.02, -0.04, -0.03],
  ['ACCESS', 0.04, 0.01, -0.03],
  ['Bern', 0.05, 0.01, -0.08],
  ['MESM', 0.05, 0.01, -0.06],
  ['UVic', 0.04, 0.03, 0.02],
  ['CNRM', 0.11, 0.06, 0.25],
  ['DCESS', 0.11, 0.06, -0.04],
  ['UKESM', 0.21, 0.28, 0.33],
  ['IAPRAS', 0.34, 0.29, 0.03],
];
/* Remaining budgets, Gt CO2, for a chance of 17, 33, 50, 67 and 83 % (rows: limit in °C above 1850–1900). */
export const CHANCES = [17, 33, 50, 67, 83];
export const BUDGETS = {
  /* IPCC AR6 WG1 Table 5.8, from 1 January 2020, rounded there to 50. */
  ar6: { 1.3: [400, 250, 150, 100, 50], 1.4: [650, 450, 350, 250, 200], 1.5: [900, 650, 500, 400, 300], 1.6: [1200, 850, 650, 550, 400], 1.7: [1450, 1050, 850, 700, 550], 1.8: [1750, 1250, 1000, 850, 650], 1.9: [2000, 1450, 1200, 1000, 800], 2: [2300, 1700, 1350, 1150, 900], 2.1: [2550, 1900, 1500, 1250, 1050], 2.2: [2850, 2100, 1700, 1400, 1150], 2.3: [3100, 2300, 1850, 1550, 1250], 2.4: [3350, 2500, 2050, 1700, 1400] },
  /* Indicators of Global Climate Change 2025 (Forster et al. 2026, ESSD 18, 3889; CC BY 4.0), from 1 January 2026: the group's data file, rounded here to 0.1, so that rounding to 10 for display gives the paper's numbers.
     https://github.com/ClimateIndicator/data, co2-budget_global_igcc-assessment_synthesis_table_IGCC-2025a.csv */
  igcc: { 1.3: [-224.9, -229, -232.9, -237.4, -244.2], 1.4: [50.6, -13.2, -48.4, -74, -97.2], 1.5: [342.1, 207.7, 134.2, 81.1, 34], 1.6: [633.5, 428.8, 316.7, 236.1, 165], 1.7: [925, 649.9, 499.4, 391.2, 296.2], 1.8: [1216.5, 871.2, 682.1, 546.4, 427.2], 1.9: [1508, 1092, 864.8, 701.4, 558.1], 2: [1799.6, 1313.2, 1047.3, 856.4, 689.2], 2.1: [2091.2, 1534.3, 1230, 1011.6, 820.3], 2.2: [2382.7, 1755.3, 1412.5, 1166.8, 951.2], 2.3: [2674.1, 1976.6, 1595.4, 1321.8, 1082.2], 2.4: [2966.4, 2197.8, 1777.9, 1476.7, 1213.3] },
  /* Same file, the variant whose chance also contains a ZEC uncertainty of 0.19 °C; it averages two emulators (MAGICC and FaIR). */
  zec: { 1.3: [270.6, 19.5, -170.2, -357.1, -596.9], 1.4: [487.6, 207.9, 8.6, -177.3, -400.7], 1.5: [719.6, 402.4, 188.4, -1.4, -217.1], 1.6: [962.7, 601.5, 368.4, 169.7, -44], 1.7: [1216.5, 805.6, 548.9, 337.9, 120.2], 1.8: [1477.9, 1012.1, 729.6, 503.4, 277.7], 1.9: [1744.8, 1221.9, 910.6, 666.7, 429.6], 2: [2015.2, 1432.9, 1091.6, 828.3, 577.2], 2.1: [2289.4, 1645.5, 1272.5, 988.1, 721.2], 2.2: [2567.2, 1859.6, 1453.7, 1147.2, 863.2], 2.3: [2845.3, 2073.9, 1634.5, 1305.5, 1002.8], 2.4: [3126.2, 2289.4, 1815.5, 1462.5, 1141.1] },
};
/* Global Carbon Budget 2025 (Friedlingstein et al. 2026, ESSD 18, 3211; CC BY 4.0), 50 %, from January 2026: AR6 with the emissions since 2020 taken off, and the value that group adopts. */
export const GCB = { 1.5: { aged: 250, own: 170 }, 1.7: { aged: 600, own: 525 }, 2: { aged: 1100, own: 1055 } };
/* Record, one value a year from 1900 to 2025. SUM: CO2 from fossil fuels, cement and land use since 1850, Gt CO2 (Our World in Data from the Global Carbon Budget, CC BY 4.0).
   WARM: human-caused warming, °C above 1850–1900, all gases and aerosols (Indicators of Global Climate Change 2025, multi-method mean, CC BY 4.0). */
export const RECORD = {
  from: 1900,
  SUM: [208, 214, 220, 227, 234, 241, 248, 256, 263, 271, 279, 286, 294, 302, 310, 318, 325, 333, 341, 348, 357, 365, 373, 382, 390, 399, 408, 417, 426, 436, 445, 454, 462, 471, 480, 489, 498, 508, 518, 528, 538, 549, 560, 571, 582, 592, 603, 614, 626, 637, 650, 664, 678, 692, 706, 722, 738, 755, 772, 789, 806, 823, 840, 857, 875, 892, 910, 929, 948, 969, 990, 1012, 1034, 1058, 1080, 1103, 1127, 1152, 1176, 1201, 1226, 1251, 1275, 1299, 1325, 1351, 1378, 1406, 1434, 1462, 1491, 1520, 1549, 1578, 1607, 1637, 1668, 1700, 1732, 1764, 1795, 1827, 1859, 1894, 1928, 1964, 2001, 2038, 2076, 2114, 2153, 2194, 2235, 2276, 2318, 2360, 2401, 2442, 2485, 2528, 2568, 2609, 2651, 2694, 2736, 2780],
  WARM: [0.041, 0.043, 0.04, 0.036, 0.035, 0.034, 0.027, 0.026, 0.026, 0.026, 0.029, 0.028, 0.033, 0.037, 0.037, 0.037, 0.041, 0.053, 0.059, 0.061, 0.067, 0.072, 0.081, 0.087, 0.09, 0.093, 0.095, 0.101, 0.107, 0.112, 0.113, 0.111, 0.117, 0.122, 0.124, 0.124, 0.128, 0.135, 0.139, 0.137, 0.134, 0.13, 0.129, 0.133, 0.139, 0.142, 0.142, 0.145, 0.157, 0.167, 0.171, 0.173, 0.175, 0.173, 0.174, 0.176, 0.176, 0.176, 0.181, 0.184, 0.186, 0.184, 0.186, 0.195, 0.2, 0.203, 0.204, 0.207, 0.211, 0.217, 0.224, 0.232, 0.239, 0.248, 0.259, 0.274, 0.286, 0.3, 0.317, 0.327, 0.338, 0.352, 0.374, 0.395, 0.412, 0.431, 0.449, 0.467, 0.489, 0.513, 0.533, 0.552, 0.575, 0.597, 0.614, 0.631, 0.647, 0.67, 0.692, 0.714, 0.734, 0.755, 0.778, 0.805, 0.829, 0.849, 0.869, 0.892, 0.916, 0.937, 0.955, 0.978, 1.005, 1.03, 1.051, 1.07, 1.09, 1.119, 1.153, 1.182, 1.21, 1.242, 1.272, 1.302, 1.337, 1.368],
};
/* CO2 emitted inside present borders, computed here from Our World in Data (Global Carbon Budget, CC BY 4.0): fossil 1850–2024; fossil and land use 1850–2024 (the two columns added, a blank fossil value counted as 0; the ready-made sum in the file is blank for early years without a fossil value); fossil 1990–2024; fossil 2024.
   Population of 2024: United Nations, World Population Prospects 2024, via Our World in Data.
   share: % of the world total (which includes ships and aircraft between countries); each: tonnes per person living in 2024; people: % of the world population in 2024. */
export const WORLD = [1843, 2736, 1066, 39]; // Gt CO2
export const NATIONS = [
  { name: 'USA', share: [23.6, 20.0, 18.1, 12.7], each: [1257, 1581, 557, 14.2], people: 4.2 },
  { name: 'China', share: [15.5, 12.5, 23.0, 32.1], each: [202, 242, 173, 8.7], people: 17.4 },
  { name: 'EU', share: [16.3, 11.7, 11.0, 6.2], each: [667, 709, 261, 5.4], people: 5.5 },
  { name: 'Russia', share: [6.6, 7.8, 5.5, 4.6], each: [841, 1475, 407, 12.3], people: 1.8 },
  { name: 'India', share: [3.6, 3.3, 5.2, 8.2], each: [45, 63, 38, 2.2], people: 17.8 },
  { name: 'Japan', share: [3.8, 2.7, 3.9, 2.5], each: [568, 602, 338, 7.8], people: 1.5 },
  { name: 'Brazil', share: [1.0, 4.9, 1.3, 1.3], each: [86, 629, 65, 2.3], people: 2.6 },
  { name: 'Indonesia', share: [0.9, 3.4, 1.4, 2.0], each: [61, 330, 52, 2.8], people: 3.5 },
  { name: 'Canada', share: [1.9, 2.5, 1.8, 1.4], each: [899, 1734, 477, 13.6], people: 0.5 },
  { name: 'Nigeria', share: [0.3, 0.5, 0.3, 0.3], each: [20, 60, 15, 0.6], people: 2.9 },
];
