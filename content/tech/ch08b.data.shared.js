// Data for TECH 8.5–8.7. Sources and limits are given beside each table.

/** G. H. Wood, The History of Wages in the Cotton Trade (1910), Table 41, p. 127: year, handloom weavers (thousands), average weekly money wage (old pence).
 *  Read from the page image. Wood calls the numbers weights for an average; 1806 is "little better than conjecture", wages from 1840 rest on weaker evidence. */
export const WOOD = [
  [1806, 184, 240], [1807, 188, 207], [1808, 192, 159], [1809, 196, 168], [1810, 200, 171], [1811, 204, 147],
  [1812, 208, 168], [1813, 212, 180], [1814, 216, 222], [1815, 220, 162], [1816, 224, 123], [1817, 228, 105],
  [1818, 232, 99], [1819, 236, 99], [1820, 240, 99], [1821, 240, 99], [1822, 240, 99], [1823, 240, 99],
  [1824, 240, 99], [1825, 240, 99], [1826, 240, 93], [1827, 240, 90], [1828, 240, 87], [1829, 240, 87],
  [1830, 240, 75], [1831, 240, 72], [1832, 227, 72], [1833, 213, 72], [1834, 200, 84], [1835, 188, 75],
  [1836, 174, 75], [1837, 160, 75], [1838, 147, 75], [1839, 135, 75], [1840, 123, 75], [1841, 110, 75],
  [1842, 97, 75], [1843, 85, 75], [1844, 72, 75], [1845, 60, 75], [1846, 57, 75], [1847, 53, 75],
  [1848, 50, 75], [1849, 47, 75],
];
/** Baines, History of the Cotton Manufacture (1835), p. 489: wages paid for weaving one kind of cambric at Bolton, 1795–1834 (old pence). Public domain. */
export const CAMBRIC = [
  399, 399, 348, 360, 300, 300, 300, 348, 288, 288, 300, 264, 216, 180, 192, 234, 168, 168, 180, 288,
  168, 144, 108, 108, 114, 108, 102, 102, 102, 102, 102, 84, 78, 72, 66, 66, 66, 66, 66, 66,
].map((d, i) => [1795 + i, d]);
/** Power looms in Great Britain: year, number, source. All are estimates of the time or later. */
export const POWER_LOOMS = [
  [1813, 2400, 'Baines'], [1820, 14150, 'Baines'], [1829, 55500, 'Baines'], [1833, 100000, 'Baines'], [1835, 108894, 'Allen'], [1845, 225000, 'Allen'], [1850, 249627, 'Allen'],
];
/** Average speed over the working day, picks per minute (Allen 2017, pp. 8–9): year, speed. */
export const SPEEDS = [[1802, 35], [1820, 65], [1822, 76], [1836, 100]];
export const HAND_SPEED = 65;
/** An unnamed manufacturer in Baines, p. 240: year, looms minded, pieces a week from, to, who worked them. A very good handloom weaver, 25 or 30 years old, made 2. */
export const PIECES = [[1823, 2, 7, 7, '2 looms, weaver about 15'], [1826, 2, 12, 15, '2 looms, weaver about 15'], [1833, 4, 18, 20, '4 looms, weaver and girl of 12']];

/** Cotton output of the United States, 1790–1860, thousand bales of 500 lb (Historical Statistics of the United States, series K 554, p. 518; US Government work).
 *  The digit for 1790 is damaged in the scan and read as 3. */
export const COTTON = [
  3, 4, 6, 10, 17, 17, 21, 23, 31, 42, 73, 100, 115, 126, 136, 146, 167, 167,
  157, 172, 178, 167, 157, 157, 146, 209, 259, 272, 262, 349, 335, 377, 439, 387, 450, 533,
  732, 565, 680, 764, 732, 805, 816, 931, 962, 1062, 1129, 1428, 1093, 1654, 1348, 1398, 2035, 1750,
  2079, 1806, 1604, 2128, 2615, 2066, 2136, 2799, 3130, 2766, 2708, 3221, 2874, 3012, 3758, 4508, 3841,
].map((b, i) => [1790 + i, b]);
/** Enslaved people counted at each US census (A Century of Population Growth, US Bureau of the Census 1909, Table 60, p. 133, read from the page image):
 *  year, all, on land already counted in 1790, on land added later,
 *  in New England and the middle states (part of the land of 1790; slavery was being ended there, except in Delaware), on land that no earlier census had covered. */
export const ENSLAVED = [
  [1790, 697624, 697624, 0, 48973, 0], [1800, 893602, 889804, 3798, 42523, 3798], [1810, 1191362, 1122110, 69252, 31258, 37671], [1820, 1538022, 1341718, 196304, 22510, 0],
  [1830, 2009043, 1577105, 431938, 6072, 15501], [1840, 2487355, 1609105, 878250, 3370, 16], [1850, 3204313, 1842570, 1361743, 2526, 58187], [1860, 3953760, 1975802, 1977958, 1816, 17],
];
/** The land that a census covered for the first time (same book), where it matters for the gap. */
export const NEW_LAND = { 1810: 'that of the Louisiana Purchase of 1803', 1830: 'Florida, bought in 1819', 1850: 'Texas and Utah, annexed in the 1840s' };
/** Cotton cleaned in a day by one machine or person, pounds of lint: label, from, to, kind. */
export const DAY = [
  { key: 'hand', label: 'By hand, at most', lo: 1, hi: 1, note: 'a man “could not clean more than a pound per day” (Baines)' },
  { key: 'roller', label: 'Indian roller gin', lo: 40, hi: 65, note: '40–65 lb (Baines)' },
  { key: 'task', label: '1793 gin: enslaved worker’s set task', lo: 50, hi: 50, note: '50 lb, forced on one enslaved worker' },
  { key: 'saw', label: 'Saw gin, by 1835', lo: 336, hi: 336, note: '3 hundredweight (Baines)' },
  { key: 'mill', label: 'Powered roller mill', lo: 800, hi: 900, note: '800–900 lb, long-staple cotton (Baines)' },
];
