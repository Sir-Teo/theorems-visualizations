// Data for TECH 8.8, 8.9 and 8.10. Every table says where it comes from and on what terms.

/** 8.8. The twenty return runs of Rocket at Rainhill, October 1829: seconds between the two posts 1.5 miles apart, typed from the scanned text of
 *  Nicholas Wood, A Practical Treatise on Rail-roads, 3rd ed. 1838, pp. 311 and 313 (public domain). Each value was checked against the clock times
 *  at both posts, and the sums against the printed totals (see tests/wave-tech8c.test.mjs). `east`: hauling; `west`: pushing. */
export const ROCKET_RUNS = [
  { start: '10:36:50', end: '13:48:38', east: [463, 428, 472, 367, 391, 355, 355, 340, 318, 252], west: [403, 502, 483, 423, 365, 522, 455, 417, 425, 312], post1: 85, printedEast: 3741, printedWest: 4307, printedTotal: 11508 },
  { start: '14:03:12', end: '17:00:21', east: [375, 357, 317, 426, 365, 351, 369, 323, 325, 224], west: [452, 440, 372, 407, 392, 438, 466, 499, 392, 318], post1: 98, printedEast: 3432, printedWest: 4177, printedTotal: 10629 },
];
/** Clock time (seconds after the start) at which each run between the posts began, from the same tables. */
export const RUN_STARTS = [
  { east: [85, 1307, 2660, 3955, 5032, 6060, 7355, 8464, 9620, 10740], west: [682, 2010, 3297, 4462, 5570, 6588, 7865, 8998, 10180, 11112] },
  { east: [98, 1198, 2288, 3323, 4537, 5594, 6657, 7779, 8952, 9912], west: [601, 1698, 2784, 3969, 5034, 6097, 7175, 8320, 9403, 10266] },
];
/** 8.8. Engines in Wood 1838 (pp. 309-326, 522-523, 540-541): heating surface in square feet round the fire and in the tubes, coke in lb per hour, water boiled in cubic feet per hour.
 *  Coke per hour is water per hour times the printed coke per cubic foot; `null` where Wood gives none. */
export const ENGINES = [
  { key: 'rocket', name: 'Rocket, Rainhill', fire: 20, tubes: 117.8, water: 18.24, per: 11.7 },
  { key: 'pareil', name: 'Sans Pareil', fire: 15.7, tubes: 74.6, water: 24, per: 28.8 },
  { key: 'old', name: 'older engines, one flue', fire: 11.5, tubes: 29.75, water: 15.92, per: 18.34 },
  { key: 'later', name: 'Rocket, better blast pipe', fire: 20, tubes: 117.8, water: 30, per: null },
];

/** 8.9. Land outline: Natural Earth 1:10m "land" (public domain), cut to southern Britain and thinned to about 0.006 degrees. [longitude, latitude]. */
export const LAND = [[[0.55,52.2],[0.55,51.518],[0.456,51.506],[0.428,51.467],[0.385,51.453],[0.448,51.46],[0.47,51.48],[0.55,51.49],[0.55,50.849],[0.365,50.819],[0.271,50.747],[0.122,50.761],[0.096,50.775],[0.035,50.781],[-0.173,50.829],[-0.233,50.822],[-0.27,50.831],[-0.398,50.802],[-0.569,50.802],[-0.733,50.767],[-0.758,50.777],[-0.773,50.766],[-0.771,50.737],[-0.79,50.73],[-0.904,50.772],[-0.906,50.788],[-0.864,50.808],[-0.905,50.829],[-0.929,50.823],[-0.919,50.836],[-0.939,50.843],[-1.021,50.844],[-1.056,50.783],[-1.083,50.781],[-1.103,50.795],[-1.069,50.844],[-1.087,50.85],[-1.165,50.844],[-1.124,50.819],[-1.125,50.789],[-1.151,50.781],[-1.255,50.832],[-1.301,50.844],[-1.339,50.873],[-1.466,50.918],[-1.323,50.826],[-1.317,50.8],[-1.419,50.788],[-1.405,50.775],[-1.488,50.758],[-1.525,50.761],[-1.559,50.719],[-1.693,50.74],[-1.772,50.72],[-1.857,50.727],[-1.94,50.691],[-1.949,50.713],[-2.022,50.72],[-2.039,50.74],[-2.083,50.699],[-2.036,50.713],[-2.003,50.681],[-1.953,50.677],[-1.953,50.652],[-1.932,50.644],[-1.967,50.617],[-1.965,50.602],[-1.984,50.597],[-2.065,50.596],[-2.157,50.621],[-2.398,50.646],[-2.436,50.638],[-2.46,50.607],[-2.466,50.585],[-2.431,50.57],[-2.429,50.558],[-2.46,50.528],[-2.46,50.565],[-2.484,50.59],[-2.693,50.693],[-2.865,50.734],[-2.963,50.723],[-2.998,50.708],[-3.06,50.713],[-3.125,50.685],[-3.166,50.693],[-3.26,50.675],[-3.296,50.638],[-3.368,50.617],[-3.421,50.629],[-3.464,50.679],[-3.433,50.61],[-3.482,50.569],[-3.506,50.521],[-3.487,50.459],[-3.532,50.455],[-3.556,50.432],[-3.549,50.416],[-3.487,50.412],[-3.487,50.405],[-3.6,50.4],[-3.6,51.227],[-3.434,51.21],[-3.385,51.186],[-3.058,51.208],[-3.029,51.22],[-3.036,51.199],[-3.022,51.192],[-3.0,51.233],[-3.022,51.323],[-2.992,51.322],[-2.988,51.347],[-2.96,51.374],[-2.975,51.384],[-2.953,51.399],[-2.921,51.394],[-2.799,51.483],[-2.716,51.5],[-2.608,51.607],[-2.58,51.619],[-2.556,51.659],[-2.465,51.726],[-2.405,51.741],[-2.381,51.762],[-2.398,51.782],[-2.42,51.753],[-2.482,51.743],[-2.522,51.706],[-2.582,51.682],[-2.713,51.587],[-2.859,51.546],[-2.943,51.543],[-2.975,51.563],[-3.016,51.532],[-3.106,51.497],[-3.145,51.46],[-3.173,51.453],[-3.16,51.432],[-3.185,51.398],[-3.219,51.403],[-3.289,51.384],[-3.539,51.399],[-3.6,51.442],[-3.6,52.2]],[[-1.083,50.713],[-1.062,50.685],[-1.156,50.651],[-1.168,50.603],[-1.279,50.583],[-1.316,50.589],[-1.486,50.669],[-1.552,50.665],[-1.569,50.658],[-1.545,50.686],[-1.506,50.708],[-1.419,50.734],[-1.425,50.72],[-1.401,50.722],[-1.319,50.772],[-1.109,50.733],[-1.097,50.713],[-1.083,50.713]],[[-0.96,50.808],[-0.939,50.781],[-1.021,50.788],[-1.021,50.795],[-0.999,50.801],[-0.973,50.83],[-0.95,50.824],[-0.96,50.808]]];
/** 8.9. Places from GeoNames (geonames.org), Creative Commons Attribution 4.0; rounded to 0.001 degree or finer, selected. Towns, not platforms: the old stations of Steventon, Shrivenham and
 *  Wootton Bassett have closed and stood up to a few km away. Wallingford Road stood about a mile north of Moulsford and later took its name; the point is that village. "Faringdon Road" is GeoNames' closed Challow Station. `printed`: minutes behind London in the
 *  Great Western notice of 1841, as quoted by Network Rail. `row`: place in the timetable. */
export const PLACES = [
  { key: 'paddington', name: 'Paddington', lon: -0.1763, lat: 51.51558, printed: null, times: [480, 540, 600, 720, 840, 960, 1140, 1255] },
  { key: 'drayton', name: 'West Drayton', lon: -0.46667, lat: 51.5, printed: null, times: [null, null, null, 746, null, null, null, 1281] },
  { key: 'slough', name: 'Slough', lon: -0.59541, lat: 51.50949, printed: null, times: [515, 575, 635, 758, 875, 995, 1175, 1293] },
  { key: 'maidenhead', name: 'Maidenhead', lon: -0.71986, lat: 51.52279, printed: null, times: [null, null, 647, 770, 887, 1007, null, 1305] },
  { key: 'twyford', name: 'Twyford', lon: -0.86037, lat: 51.47518, printed: null, times: [null, 603, null, 789, 905, 1025, null, null] },
  { key: 'reading', name: 'Reading', lon: -0.97113, lat: 51.45625, printed: 4, times: [553, 615, 675, 801, 917, 1037, 1213, 1333] },
  { key: 'pangbourne', name: 'Pangbourne', lon: -1.08519, lat: 51.4837, printed: null, times: [566, null, null, 814, null, 1050, 1225, null] },
  { key: 'goring', name: 'Goring', lon: -1.13342, lat: 51.52322, printed: null, times: [574, null, null, null, 937, null, 1233, null] },
  { key: 'wallingford', name: 'Wallingford Road', lon: -1.15056, lat: 51.55263, printed: null, times: [null, 639, null, 828, null, 1064, 1241, 1357] },
  { key: 'steventon', name: 'Steventon', lon: -1.32145, lat: 51.62473, printed: 5.5, times: [599, 659, 717, 848, 961, 1083, 1261, 1377] },
  { key: 'challow', name: 'Faringdon Road', lon: -1.48943, lat: 51.6128, printed: null, times: [617, 676, 734, 866, 979, 1101, 1279, 1394] },
  { key: 'shrivenham', name: 'Shrivenham', lon: -1.65461, lat: 51.59853, printed: null, times: [634, null, 751, null, 996, null, 1296, null] },
  { key: 'bassett', name: 'Wootton Bassett', lon: -1.9045, lat: 51.5419, printed: null, times: [653, 710, 770, 900, 1015, 1135, 1315, 1428] },
  { key: 'cirencester', name: 'Cirencester', lon: -1.97145, lat: 51.71927, printed: 7.5, times: null },
  { key: 'chippenham', name: 'Chippenham', lon: -2.12472, lat: 51.46, printed: 8, times: null },
  { key: 'bath', name: 'Bath', lon: -2.36172, lat: 51.3751, printed: 11, times: null },
  { key: 'bristol', name: 'Bristol', lon: -2.59665, lat: 51.45523, printed: 11, times: null },
  { key: 'bridgwater', name: 'Bridgwater', lon: -3.00356, lat: 51.12837, printed: 14, times: null },
];
/** Departures of the eight through trains in Bradshaw's Railway Companion, 1841, p. 8 (public domain; times typed from the page, minutes after midnight, null = no stop).
 *  All their stops are here. Ealing, Hanwell and Southall are left out: the page gives none of these eight trains a time there. */
export const TRAINS = ['8 a.m.', '9 a.m.', '10 a.m.', '12 noon', '2 p.m.', '4 p.m.', '7 p.m.', '8.55 p.m. mail'];
/** 8.9. Local mean time minus Greenwich mean time, in minutes: IANA time zone database (public domain); Bristol from its longitude in GeoNames.
 *  `clock`: [year from which the railway or legal clock showed this, minutes from Greenwich]. Before the first entry the town kept its own mean time. */
export const CITIES = [
  { name: 'Bristol', sun: -4 * 2.59665, clock: [[1841.5, 0]] },
  { name: 'Dublin', sun: -(25 + 21 / 60), clock: [[1916.76, 0]] },
  { name: 'Paris', sun: 9 + 21 / 60, clock: [[1911.19, 0]] },
  { name: 'Berlin', sun: 53 + 28 / 60, clock: [[1893.25, 60]] },
  { name: 'New York', sun: -(296 + 2 / 60), clock: [[1883.88, -300]] },
  { name: 'Chicago', sun: -(350 + 36 / 60), clock: [[1883.88, -360]] },
  { name: 'Denver', sun: -(419 + 56 / 60), clock: [[1883.88, -420]] },
  { name: 'Los Angeles', sun: -(472 + 58 / 60), clock: [[1883.88, -480]] },
];
/** 8.9. Railway line open, thousand km: a few values quoted from the NBER data set of Comin and Hobijn (2004), after B. R. Mitchell. */
export const RAILS = {
  'United States': [[1840, 4.535], [1860, 49.288], [1880, 150.091], [1913, 401.977]],
  Britain: [[1840, 2.39], [1850, 9.797], [1880, 25.06], [1913, 32.623]],
  Germany: [[1840, 0.469], [1850, 5.856], [1880, 33.838], [1913, 61.159]],
  France: [[1840, 0.41], [1850, 2.915], [1880, 23.089], [1913, 40.77]],
};
/** 8.9. How common time came: kind 'rail' = agreed or ordered by railways, 'law' = by law, 'open' = our source gives the date but not by whose act. */
export const STEPS = [
  { land: 'Britain', year: 1840.85, kind: 'rail', text: 'November 1840: the Great Western Railway orders London time at its stations.' },
  { land: 'Britain', year: 1847.72, kind: 'rail', text: '22 September 1847: the Railway Clearing House recommends Greenwich time at all stations; many lines change on 1 December.' },
  { land: 'Britain', year: 1880.58, kind: 'law', text: '2 August 1880: in legal documents, time means Greenwich mean time in Great Britain and Dublin mean time in Ireland.' },
  { land: 'Sweden', year: 1879, kind: 'open', text: '1 January 1879: Sweden adopts one national time. So Allen told the conference of 1884, without saying by what act.' },
  { land: 'United States', year: 1883.88, kind: 'rail', text: '18 November 1883: railways of the United States and Canada change to hourly zones, by agreement and not by federal law.' },
  { land: 'United States', year: 1918.21, kind: 'law', text: '19 March 1918: the Standard Time Act makes the zones federal law.' },
  { land: 'France', year: 1891.2, kind: 'law', text: '14 March 1891: Paris mean time becomes legal time in France and Algeria.' },
  { land: 'Germany', year: 1893.25, kind: 'law', text: '1 April 1893: the mean time of the 15th meridian east becomes legal time in Germany.' },
  { land: 'France', year: 1911.19, kind: 'law', text: 'March 1911: legal time in France becomes Paris time less 9 min 21 s, which is Greenwich time. The law does not name Greenwich.' },
  { land: 'Ireland', year: 1880.58, kind: 'law', text: '2 August 1880: in legal documents, time in Ireland means Dublin mean time, 25 min 21 s behind Greenwich.' },
  { land: 'Ireland', year: 1916.76, kind: 'law', text: '1 October 1916: Ireland changes from Dublin to Greenwich time.' },
];

/** 8.10. Trials of Rattler (screw) and Alecto (paddles), 1845, typed from John Bourne, A Treatise on the Screw Propeller, 1852, pp. 117-122 (public domain).
 *  knots of Rattler; indicated horsepower; thrust on the screw shaft in lb; printed thrust horsepower. Trial 11 has no indicated power: the indicator was damaged. */
export const TRIALS = [
  { tag: '1', name: 'trial 1, calm', knots: 9.2, ihp: 334.6, thrust: 8722, printed: 247.8 },
  { tag: '3, start', name: 'trial 3, against a strong wind', knots: 5.5, ihp: 364, thrust: 9482, printed: 160.2 },
  { tag: '3, end', name: 'trial 3, wind easing', knots: 8.8, ihp: 388, thrust: 9263, printed: 249 },
  { tag: 'after 3', name: 'run after trial 3, before the wind', knots: 10, ihp: 368.8, thrust: 9437, printed: 290.2 },
  { tag: '7', name: 'trial 7, towing Alecto without paddles', knots: 7, ihp: 351.6, thrust: 10278, printed: 222.6 },
  { tag: '9, pull', name: 'trial 9, the pull', knots: 2.8, ihp: 299.8, thrust: 10505, printed: 90.41 },
  { tag: '8 knots', name: 'reduced power, 8 knots', knots: 8, ihp: 204.7, thrust: 6213, printed: 152.6 },
  { tag: '6 knots', name: 'reduced power, 6 knots', knots: 6, ihp: 126.7, thrust: 4802, printed: 88.4 },
  { tag: '10', name: 'trial 10, wind on the bow', knots: 9.07, ihp: 324, thrust: 7871, printed: 219.2 },
];
/** 8.10. UK registered tonnage, thousand tons [year, sail, steam]: a few values quoted from the NBER data set of Comin and Hobijn (2004). */
export const TONNAGE = [[1840, 2680, 88], [1850, 3397, 168], [1860, 4204, 454], [1865, 4937, 823], [1870, 4578, 1113], [1882, 3622, 3335], [1883, 3514, 3728], [1890, 2936, 5043], [1900, 2247, 6917], [1913, 903, 10992]];
/** 8.10. Mean days from Liverpool to New York on emigrant voyages [year, sail, steam]: values quoted from T. Hatton, IZA Discussion Paper 16274 (2023), Table 2 and text; null = not quoted. */
export const CROSSING = [[1853, 41.7, null], [1857, 37.1, 14.9], [1860, 36.8, 15.4], [1863, 39.8, 15.2], [1866, 38.8, 15.1], [1869, 41.2, 14.0], [1900, null, 8.0], [1909, null, 7.8], [1913, null, 8.4]];
