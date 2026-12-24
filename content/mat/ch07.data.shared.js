// Pearlite forced to grow at a set speed through a temperature gradient, Fe–C eutectoid. Values printed in Table 2 of
// D. D. Pearson, "Directional growth of pearlite in iron-carbon eutectoid alloys", Ames Laboratory thesis report, 1977,
// OSTI 7305757 (US-government-sponsored; the page carries no licence, so only the printed numbers are given, as facts).
// Copied by us from the page image. Columns: speed (µm/s), undercooling T_E − T (°C), its stated error, average spacing (µm), its stated error.
// Two more rows of the table (2.20 and 7.70 µm/s) have a spacing but no temperature; their undercooling is null here.
export const PEARLITE = [
  [1.11, 12, 3, 0.58, 0.07], [2.2, null, null, 0.38, 0.032], [4.43, 22, 3, 0.31, 0.036], [7.7, null, null, 0.22, 0.025],
  [10.8, 40, 5, 0.2, 0.03], [15.4, 45, 3, 0.16, 0.016], [24.7, 58, 3, 0.15, 0.025], [34.4, 72, 3, 0.11, 0.016],
  [48.7, 76, 3, 0.1, 0.016], [56.4, 81, 5, 0.095, 0.015], [67.4, 86, 4, 0.083, 0.012], [83.6, 104, 6, 0.065, 0.0086], [106, 121, 6, 0.067, 0.0094],
];
/** Eutectoid temperature of the table (interface temperature plus undercooling), °C. */
export const T_E = 727;
