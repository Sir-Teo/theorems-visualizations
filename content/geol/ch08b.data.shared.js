// Data for GEOL 8.4 to 8.6. Each block names its source and terms.

/* The inner core of ak135 (Kennett, Engdahl and Buland 1995; paper not read): depth (km), P speed (km/s). Retyped, like the rest of the table in ch08.data.shared.js, from ak135.tvel in ObsPy
   (https://raw.githubusercontent.com/obspy/obspy/master/obspy/taup/data/ak135.tvel; LGPL v3; no separate licence for the numbers was found). */
export const AK135_INNER = [[5153.5, 11.0427], [5204.61, 11.0585], [5255.32, 11.0718], [5306.04, 11.085], [5356.75, 11.0983], [5407.46, 11.1166], [5458.17, 11.1316], [5508.89, 11.1457], [5559.6, 11.159], [5610.31, 11.1715], [5661.02, 11.1832], [5711.74, 11.1941], [5813.16, 11.2134], [5863.87, 11.2219], [5914.59, 11.2295], [5965.3, 11.2364], [6016.01, 11.2424], [6066.72, 11.2477], [6117.44, 11.2521], [6168.15, 11.2557], [6218.86, 11.2586], [6269.57, 11.2606], [6320.29, 11.2618], [6371, 11.2622]];

/* The Preliminary Reference Earth Model (Dziewonski and Anderson 1981, Phys. Earth Planet. Inter. 25, 297-356), isotropic form for waves of 1 s, crust without the ocean, as polynomials in x = r/6371.
   Rows: inner and outer radius (km), then the coefficients of density (g/cm3), P speed and S speed (km/s). They return the 88-row table stored with ObsPy (https://raw.githubusercontent.com/obspy/obspy/master/obspy/taup/data/prem.nd)
   to 0.001 at every row; that package has the LGPL v3, and no separate licence for the numbers was found. No code or data file of the package is copied. */
export const PREM = [
  [0, 1221.5, [13.0885, 0, -8.8381], [11.2622, 0, -6.3640], [3.6678, 0, -4.4475]],
  [1221.5, 3480, [12.5815, -1.2638, -3.6426, -5.5281], [11.0487, -4.0362, 4.8023, -13.5732], [0]],
  [3480, 3630, [7.9565, -6.4761, 5.5283, -3.0807], [15.3891, -5.3181, 5.5242, -2.5514], [6.9254, 1.4672, -2.0834, 0.9783]],
  [3630, 5600, [7.9565, -6.4761, 5.5283, -3.0807], [24.9520, -40.4673, 51.4832, -26.6419], [11.1671, -13.7818, 17.4575, -9.2777]],
  [5600, 5701, [7.9565, -6.4761, 5.5283, -3.0807], [29.2766, -23.6027, 5.5242, -2.5514], [22.3459, -17.2473, -2.0834, 0.9783]],
  [5701, 5771, [5.3197, -1.4836], [19.0957, -9.8672], [9.9839, -4.9324]],
  [5771, 5971, [11.2494, -8.0298], [39.7027, -32.6166], [22.3512, -18.5856]],
  [5971, 6151, [7.1089, -3.8045], [20.3926, -12.2569], [8.9496, -4.4597]],
  [6151, 6346.6, [2.6910, 0.6924], [4.1875, 3.9382], [2.1519, 2.3481]],
  [6346.6, 6356, [2.9], [6.8], [3.9]],
  [6356, 6371, [2.6], [5.8], [3.2]],
];

/* Williamson and Adams 1923, J. Washington Acad. Sci. 13 (19), Table 1, p. 418 (public domain; from the machine-read text at archive.org, checked by recomputation).
   Rows: radius (1000 km), density of Laplace's law (g/cm3), mass inside (10^27 g), K/rho from the earthquake speeds (10^12 cm2/s2), density by compression alone after one pass (g/cm3).
   The printed mass 3.86 at 5000 km seems to be a slip: the printed densities give 3.72. It is kept here and not used. */
export const WA1923 = [[6.37, 3.00, 5.98, 0.299, 3.00], [6.0, 3.61, 5.39, 0.446, 3.32], [5.5, 4.44, 4.56, 0.651, 3.63], [5.0, 5.27, 3.86, 0.901, 3.89], [4.5, 6.08, 2.92, 1.001, 4.10], [4.0, 6.86, 2.18, 1.001, 4.29], [3.5, 7.58, 1.55, 1.001, 4.48], [3.0, 8.25, 1.02, 0.890, 4.68]];
