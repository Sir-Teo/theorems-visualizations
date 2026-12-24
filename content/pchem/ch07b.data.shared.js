// Data for PCHEM 7.4, 7.5, 7.7 and 7.8. Sources and licences stand with each table.

/** log10 of the formation constant (standard pressure 1 bar): [T in K, log Kf]. Selected values, cited from the NIST-JANAF Thermochemical Tables
 *  (N-007, N-032, H-083, C-093, C-095, H-064), https://janaf.nist.gov. The elements N2 and H2 have log Kf = 0 by definition. */
export const LOG_KF = {
  NO2: [[250, -10.103], [298.15, -8.98], [300, -8.944], [350, -8.125], [400, -7.517], [450, -7.046], [500, -6.672], [600, -6.114], [700, -5.717]],
  N2O4: [[250, -17.449], [298.15, -17.132], [300, -17.122], [350, -16.902], [400, -16.742], [450, -16.618], [500, -16.518], [600, -16.359], [700, -16.234]],
  NH3: [[298.15, 2.867], [300, 2.818], [400, 0.776], [500, -0.501], [600, -1.382], [700, -2.029]],
  CO: [[298.15, 24.03], [300, 23.911], [400, 19.11], [500, 16.236], [600, 14.32], [700, 12.948]],
  CO2: [[298.15, 69.095], [300, 68.67], [400, 51.539], [500, 41.259], [600, 34.404], [700, 29.505]],
  H2O: [[298.15, 40.047], [300, 39.785], [400, 29.238], [500, 22.884], [600, 18.631], [700, 15.582]],
};
/** JANAF, 298.15 K: heat capacities at constant pressure, J/(K mol), and the enthalpy of N2O4 = 2 NO2, J/mol. */
export const CP = { NO2: 36.974, N2O4: 77.256 }, DH = 57111;

/** Deville and Troost, C. R. Acad. Sci. 64 (1867), p. 240: [°C, density relative to air]. Public domain. Barometer 747 to 764 mm of mercury. */
export const DENSITY = [[26.7, 2.65], [35.4, 2.53], [39.8, 2.46], [49.6, 2.27], [60.2, 2.08], [70, 1.92], [80.6, 1.8], [90, 1.72], [100.1, 1.68], [111.3, 1.65], [121.5, 1.62], [135, 1.6], [154, 1.58], [183.2, 1.57]];
/** Barometer range in bar (1 mm of mercury = 1.33322 mbar), and van 't Hoff's density of undissociated N2O4 relative to air. */
export const BAROMETER = [0.9959, 1.0186], D0 = 3.179;

/** Guldberg and Waage, Études sur les affinités chimiques (Christiania, 1867), public domain; read from the page scans.
 *  BaSO4(s) + K2CO3 = BaCO3(s) + K2SO4 in boiling water. [K2CO3 put in, K2SO4 put in, BaSO4 converted], all per 100 of BaSO4. */
export const PRINTED = [[200, 0, 39.5], [250, 0, 50], [350, 0, 71.9], [250, 25, 30], [300, 25, 40.8], [200, 50, 0.5]]; // p. 7, beside the law
/** Series 12 and 15, p. 19, 500 molecules of water per molecule of BaSO4. Where only the unchanged sulfate y is printed, x = 100 − y.
 *  Series 12a: "La solution du carbonate de potasse ... n'a pas été pure". From it come the first, second, fourth, fifth and sixth row; the third (100, 17.5) is copied there from series 3.
 *  Left out: six runs with 500 or more K2CO3, where almost no BaSO4 was left. In the last row of series 15 the scan has x and y the wrong way round (p. 7 gives 0.5, "trace"). */
export const RUNS = [[25, 0, 3.6], [50, 0, 7.9], [100, 0, 17.5], [200, 0, 36.1], [300, 0, 56.9], [400, 0, 78.2], [100, 0, 17.6], [200, 0, 39.5], [250, 0, 50], [350, 0, 74.6], [350, 0, 71.9],
  [150, 25, 1.7], [150, 25, 3.1], [200, 25, 20.5], [200, 25, 17.4], [200, 25, 14.9], [200, 25, 13.4], [250, 25, 30], [300, 25, 40.7], [380, 25, 59.3], [400, 25, 56.5], [200, 50, 0.5]];
/** Series 13: [BaSO4 per 100 K2CO3, share of the K2CO3 converted in %]; series 14: [molecules of water, % converted], equal amounts of the two salts. */
export const SOLID = [[25, 15.5], [50, 16.6], [100, 17.5], [200, 16.3], [400, 14.8], [500, 18.5]], WATER = [[66.67, 27], [100, 24], [500, 17.5], [600, 15.8], [1000, 15]];
