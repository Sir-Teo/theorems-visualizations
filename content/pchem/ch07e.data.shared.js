// Data for PCHEM 7.11, 7.17 and 7.18. Sources and licences stand with each table.

/** log10 of the formation constant (standard pressure 1 bar): [T in K, log Kf]. Selected values, cited from the NIST-JANAF Thermochemical Tables
 *  (NIST Standard Reference Data 13, doi 10.18434/T42S31; tables H-083, C-093, C-095, H-005, H-063, H-064), https://janaf.nist.gov. */
export const LOG_KF = {
  NH3: [[298.15, 2.867], [400, 0.776], [500, -0.501], [600, -1.382], [700, -2.029], [800, -2.524], [900, -2.916], [1000, -3.234], [1100, -3.496], [1200, -3.716], [1300, -3.903]],
  CO: [[298.15, 24.03], [500, 16.236], [700, 12.948], [900, 11.109], [1100, 9.928], [1300, 9.101], [1500, 8.488], [1700, 8.013], [1900, 7.633], [2100, 7.322], [2300, 7.062], [2500, 6.84], [2700, 6.648], [2900, 6.481], [3100, 6.333]],
  CO2: [[298.15, 69.095], [500, 41.259], [700, 29.505], [900, 22.969], [1000, 20.679], [1100, 18.805], [1200, 17.242], [1300, 15.919], [1500, 13.8], [1700, 12.178], [1900, 10.896], [2100, 9.858], [2300, 8.998], [2500, 8.275], [2700, 7.658], [2900, 7.126], [3100, 6.661]],
  HI: [[500, 1.054], [600, 0.953], [700, 0.877], [800, 0.818], [900, 0.77], [1000, 0.732], [1100, 0.699], [1200, 0.672], [1300, 0.649]],
  WATER: [[280, 44.796], [298.15, 41.546], [320, 38.131], [340, 35.396], [360, 32.97], [380, 30.805], [400, 28.86], [420, 27.105], [440, 25.513], [460, 24.063]],
  STEAM: [[298.15, 40.047], [300, 39.785], [400, 29.238], [500, 22.884]],
  // Robie and Hemingway 1995, U.S. Geological Survey Bulletin 2131 (public domain), calcite and lime
  CALCITE: [[800, 65.23], [900, 56.52], [1000, 49.55], [1100, 43.86], [1200, 39.1]],
  LIME: [[800, 35.93], [900, 31.33], [1000, 27.65], [1100, 24.64], [1200, 22.1]],
};
/** JANAF at 700 K: heat capacities at constant pressure, J/(K mol), and the enthalpy of formation of NH3, J/mol. */
export const CP700 = { N2: 30.754, H2: 29.441, NH3: 48.354 }, DHF700 = -52618;

/** Le Chatelier's case of no heat: ester formed, % of the limit mixture, as quoted by van 't Hoff, Etudes de dynamique chimique (1884), p. 128: [K, %]. Public domain. */
export const ESTER = [[283.15, 65.2], [493.15, 66.5]];

/** Larson and Dodge, J. Am. Chem. Soc. 45 (1923), Table I, p. 2925, read from the page scan (US public domain by age).
 *  % NH3 at equilibrium in gas with 76.2% H2, 23.5% N2 and 0.3% argon: [°C, at 10, 30, 50 and 100 atm]. */
export const LARSON = [[325, 10.38, null, null, null], [350, 7.35, 17.8, 25.11, null], [375, 5.25, 13.35, 19.44, 30.95], [400, 3.85, 10.09, 15.11, 24.91], [425, 2.8, 7.59, 11.71, 20.23], [450, 2.04, 5.8, 9.17, 16.35], [475, 1.61, 4.53, 7.13, 12.98], [500, 1.2, 3.48, 5.58, 10.4]];
/** Share of argon in that gas. */
export const ARGON_1923 = 0.003;

/** Haber's Nobel lecture, p. 336: % NH3 at rest for 3 H2 to 1 N2, calculated by Haber: [°C, at 1, 30, 100 and 200 atm]. Numbers cited as facts. */
export const HABER = [[200, 15.3, 67.6, 80.6, 85.8], [300, 2.18, 31.8, 52.1, 62.8], [400, 0.44, 10.7, 25.1, 36.3], [500, 0.129, 3.62, 10.4, 17.6], [600, 0.049, 1.43, 4.47, 8.25], [700, 0.0223, 0.66, 2.14, 4.11], [800, 0.0117, 0.35, 1.15, 2.24], [900, 0.0069, 0.21, 0.68, 1.34], [1000, 0.0044, 0.13, 0.44, 0.87]];
/** Haber and Le Rossignol, mean values, as reprinted in B. Johnson, Making Ammonia (Springer 2022, CC BY 4.0), Tables 11.3 and 11.6: [°C, % NH3].
 *  1907 at 1 atm (volume percents added by Johnson); 1908 at 30 atm (at 974 °C the value from slower gas; the paper gives "above 0.144"). */
export const Y1907 = [[700, 0.0221], [750, 0.0152], [800, 0.0109], [850, 0.0091], [930, 0.0065], [1000, 0.0048]];
export const Y1908 = [[700, 0.654], [801, 0.344], [901, 0.207], [974, 0.152]];
