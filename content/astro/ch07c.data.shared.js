// Numbers typed from two journal tables, checked against the page images. No open licence is stated: they are used as cited facts, not as a copy of the tables.
/** Schwarzschild & Härm 1962, ApJ 136, 158, Tables 3 and 4: the models through the peak of the helium flash.
 *  model, seconds from the peak, log10 of: central temperature (K), density (g/cm³), pressure (dyn/cm²), helium-burning power (erg/s; none printed for model 35), power passing the hydrogen shell outwards (erg/s) */
export const SH62 = [
  [29, -875.2, 8.2913, 5.6969, 22.067, 44.417, 36.6707], [30, -288.7, 8.3231, 5.6654, 22.0246, 45.292, 36.6629], [31, -109.3, 8.3664, 5.6221, 21.9682, 45.543, 36.6535], [32, -28.6, 8.4185, 5.5744, 21.91, 45.887, 36.6449],
  [33, -8.1, 8.4637, 5.5398, 21.8718, 46.115, 36.64], [34, -1.6, 8.5155, 5.5121, 21.8462, 46.085, 36.6371], [35, 0, 8.5458, 5.5, 21.8369, null, 36.6363], [36, 43.2, 8.5309, 5.4298, 21.7517, 46.2123, 36.6205],
  [37, 342.7, 8.4927, 5.2994, 21.5831, 45.5779, 36.5874], [38, 1160, 8.4606, 5.1932, 21.4448, 45.0488, 36.5581], [39, 4155, 8.4256, 5.081, 21.2976, 44.4784, 36.5248], [40, 16080, 8.3879, 4.9621, 21.141, 43.866, 36.4868],
  [41, 63660, 8.3486, 4.8402, 20.9798, 43.2425, 36.4447], [42, 1522000, 8.3045, 4.7047, 20.8002, 41.6509, 36.3905],
].map(([model, t, logT, logRho, logP, logBurn, logOut]) => ({ model, t, T: 10 ** logT, logRho, logP, logBurn, logOut }));
/** Baker & Kippenhahn 1965, ApJ 142, 868, Table 1: envelope models along one crossing of the strip by a star of 7 solar masses.
 *  model, log L/L☉, log effective temperature, period of the fundamental and of the first overtone (days), and their constants Q (days) */
/** (Model 1: the printed overtone period and Q differ by 5%; the paper calls its period uncertain.) */
export const BK65 = [
  [1, 3.587, 3.628, 25.8, 14.4, 0.0553, 0.0294], [2, 3.603, 3.65, 20.5, 12.7, 0.0496, 0.0303], [3, 3.617, 3.669, 17.3, 11.5, 0.0468, 0.0309], [4, 3.627, 3.68, 15.9, 10.8, 0.0454, 0.031], [5, 3.636, 3.69, 14.7, 10.2, 0.0444, 0.0309],
  [6, 3.647, 3.71, 12.7, 9.04, 0.0432, 0.0307], [7, 3.663, 3.726, 11.5, 8.26, 0.0423, 0.0304], [8, 3.671, 3.74, 10.4, 7.52, 0.0417, 0.0302], [9, 3.676, 3.75, 9.71, 7.07, 0.0412, 0.03], [10, 3.678, 3.76, 8.96, 6.55, 0.0408, 0.0298],
  [11, 3.681, 3.77, 8.32, 6.12, 0.0403, 0.0297], [12, 3.684, 3.78, 7.72, 5.7, 0.0399, 0.0295], [13, 3.687, 3.79, 7.18, 5.31, 0.0396, 0.0293], [14, 3.688, 3.8, 6.67, 4.95, 0.0392, 0.0291], [15, 3.691, 3.81, 6.19, 4.6, 0.0389, 0.0289],
].map(([model, logL, logTe, P0, P1, Q0, Q1]) => ({ model, logL, logTe, P0, P1, Q0, Q1 }));
