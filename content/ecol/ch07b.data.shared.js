// Data for ECOL 7.4, 7.7 and 7.9. Bare numbers with credit; no figure and no file of the sources is copied.

/** LIDET, printed values of Harmon et al. 2009, Global Change Biology 15, 1320–1338, Tables 1 and 3.
 * [code, site, mean temperature (°C), rain (mm a year), then mean % of mass left at the end for leaves of
 * sugar maple (Acer saccharum), Drypetes glauca, chestnut oak (Quercus prinus), wheat (Triticum aestivum), pine (Pinus spp.)], sorted by temperature. */
export const LIDET = [
  ["ARC", "Arctic Lakes, Alaska", -7, 327, 32.33, 36.47, 36.11, 46.0, 63.83],
  ["BNZ", "Bonanza Creek, Alaska", -5, 403, 30.87, 32.62, 34.23, 27.09, 47.71],
  ["NWT", "Niwot Ridge, Colorado", -3.7, 1249, 36.06, 37.59, 47.89, 43.9, 56.39],
  ["LVW", "Loch Vale, Colorado", 1.6, 1096, 52.1, 31.04, 49.23, 29.47, 64.51],
  ["JUN", "Juneau, Alaska", 4.4, 2878, 30.59, 18.14, 28.17, 30.79, 40.46],
  ["NLK", "North Temperate Lakes, Wisconsin", 4.4, 677, 50.99, 45.69, 68.45, 65.46, 75.22],
  ["HBR", "Hubbard Brook, New Hampshire", 5, 1396, 23.14, 9.49, 14.94, 8.78, 13.04],
  ["CDR", "Cedar Creek, Minnesota", 5.5, 823, 35.38, 13.28, 29.02, 3.77, 23.48],
  ["HFR", "Harvard Forest, Massachusetts", 7.1, 1152, 10.42, 11.14, 12.03, 13.19, 26.0],
  ["AND", "H. J. Andrews, Oregon", 8.6, 2309, 19.98, 5.89, 20.28, 20.59, 21.92],
  ["CPR", "Central Plains, Colorado", 8.9, 440, 41.29, 27.17, 31.09, 34.97, 44.26],
  ["KBS", "Kellogg Station, Michigan", 9, 811, 7.29, 5.19, 9.03, 2.64, 44.63],
  ["OLY", "Olympic Park, Washington", 10, 1531, 19.48, 8.29, 15.22, 6.36, 27.01],
  ["CWT", "Coweeta, North Carolina", 12.5, 1906, 11.04, 2.64, 4.86, 7.98, 9.47],
  ["KNZ", "Konza Prairie, Kansas", 12.8, 791, 31.57, 5.37, 54.36, 19.04, 26.85],
  ["BSF", "Blodgett Forest, California", 14.4, 1244, 50.32, 24.0, 49.0, 34.0, 64.77],
  ["JRN", "Jornada, New Mexico", 14.6, 298, 0.11, 30.06, 37.05, 6.33, 7.69],
  ["VCR", "Virginia Coast", 15, 1138, 20.63, 4.67, 8.63, 0.07, 47.08],
  ["SEV", "Sevilleta, New Mexico", 16, 254, 35.74, 58.76, 64.61, 50.89, 52.36],
  ["SMR", "Santa Margarita, California", 16.4, 240, 63.6, 30.83, 49.25, 32.51, 48.53],
  ["MTV", "Monteverde, Costa Rica", 17.7, 2685, 16.25, 9.24, 17.2, 10.65, 35.6],
  ["NIN", "North Inlet, South Carolina", 18.1, 1491, 9.44, 0.59, 4.49, 0.03, 8.2],
  ["UFL", "University of Florida", 21, 1238, 16.55, 2.76, 8.89, 6.28, 28.24],
  ["LUQ", "Luquillo, Puerto Rico", 23, 3363, 15.97, 7.16, 12.11, 9.58, 28.34],
  ["LBS", "La Selva, Costa Rica", 25, 4099, 13.2, 9.97, 18.35, 16.2, 19.26],
  ["BCI", "Barro Colorado, Panama", 25.6, 2692, 6.92, 2.88, 9.09, 8.38, 46.35],
  ["GSF", "Guánica, Puerto Rico", 26.3, 508, 52.16, 35.4, 41.17, 15.18, 64.87],
];

/** Our own summary of the litter database of Zhang, Hui, Luo & Zhou 2008 (J. Plant Ecology 1, 85–93): [from °C, to °C, n, lower quartile, median, upper quartile] of k (per year). No rows of the database are shipped. */
export const K_CLASS = [[-15, 0, 9, 0.074, 0.117, 0.135], [0, 5, 35, 0.126, 0.218, 0.315], [5, 10, 59, 0.16, 0.265, 0.342], [10, 15, 53, 0.238, 0.39, 0.464], [15, 20, 18, 0.299, 0.432, 0.551], [20, 25, 23, 0.386, 0.648, 1.209], [25, 30, 13, 0.656, 1.117, 1.529]];
/** Straight line printed in the paper (n = 293 in the text) and our own refit of ln k to the 210 values with a temperature. */
export const K_LINE = { slope: 0.0376, at0: 0.0819, r2: 0.29 }, K_LOG = { slope: 0.0820, at0: -2.119, r2: 0.30, n: 210 };

/** Yanai et al. 2013, Environ. Sci. Technol. 47, 11440–11448, Table 1: nitrogen (kg N per hectare and year), watershed 6 of Hubbard Brook.
 * [years, rain and dust in, streams out, living biomass, dead wood, forest floor, printed missing term]. Minus: into streams or into a growing stock; plus: into or released within the forest. */
export const BROOK = [
  ['1965–1977', 9.0, -4.7, -16.9, -0.1, -1.7, -14.4], ['1977–1982', 8.6, -2.6, -3.4, -0.5, -1.7, 0.4], ['1982–1987', 7.3, -1.7, -2.3, -0.9, -1.7, 0.7],
  ['1987–1992', 9.2, -2.5, -5.4, -1.2, -1.7, -1.7], ['1992–1997', 9.5, -1.0, 1.2, 0.2, -1.7, 8.1], ['1997–2002', 8.8, -1.9, 2.4, -2.3, -1.7, 5.3], ['2002–2007', 6.5, -1.3, 10.0, -1.8, -1.7, 11.7],
];
/** Same paper: mineral soil N and its standard deviation (kg N/ha), and the smallest change that 60 pits could detect. */
export const SOIL_N = { stock: 5900, sd: 2700, detect: 730, pits: 60 };

/** Randerson et al. 2025, Science Advances (PMC12422194), table of the two budgets for 2000–2019: [mean, 1 σ], Gt C a year. "land" is the net sink, after losses from land use. */
export const BUDGETS = { gcp: { name: 'Global Carbon Project', fossil: [8.6, 0.4], air: [4.6, 0.1], sea: [2.5, 0.4], land: [1.6, 0.6] }, weak: { name: 'weak-sink hypothesis', fossil: [8.1, 0.9], air: [4.6, 0.1], sea: [2.7, 0.5], land: [0.8, 0.7] } };
