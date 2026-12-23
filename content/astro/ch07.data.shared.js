// Data for ASTRO 7.1–7.4. Each block names its source and licence. Nothing here is about people.

/* Dense cores in the Aquila cloud, seen by Herschel. Könyves et al. (2015), arXiv:1507.05926; table through VizieR J/A+A/584/A91.
 * The table states no licence of its own, so only COUNTS made here are kept, no single core: number of cores per cell,
 * [i, j, count] with log10(radius/pc) from i/10 to (i+1)/10 and log10(mass / critical mass) from j/10 to (j+1)/10.
 * Critical mass = 2.4 R c²/G at 10 K, distance 260 pc (thermal pressure only), worked out here from the radius and mass of each core:
 * the table prints the ratio to one decimal only, which leaves false gaps among the heavy cores. `bound`: called prestellar in the table; `loose`: starless, not bound.
 * This is the full table (469 and 216); the paper later sets 34 of these aside as likely background. */
export const CORES = {
  bound: [[-20,-6,2],[-20,-5,1],[-20,-2,1],[-20,-1,2],[-20,0,1],[-20,2,1],[-20,3,1],[-20,7,1],[-19,-7,1],[-19,-6,1],[-19,-5,2],[-19,-3,2],[-19,-2,2],[-19,-1,2],[-19,1,3],[-19,2,1],[-19,3,1],[-19,4,1],[-18,-7,5],[-18,-6,9],[-18,-5,4],[-18,-4,4],[-18,-3,9],[-18,-2,8],[-18,-1,5],[-18,0,2],[-18,1,4],[-18,2,6],[-18,3,1],[-18,4,1],[-18,6,2],[-18,8,1],[-18,9,3],[-18,10,2],[-18,12,1],[-18,14,1],[-17,-7,2],[-17,-6,16],[-17,-5,12],[-17,-4,9],[-17,-3,12],[-17,-2,7],[-17,-1,8],[-17,0,7],[-17,1,3],[-17,2,2],[-17,3,5],[-17,4,4],[-17,5,1],[-17,6,2],[-17,7,1],[-17,8,1],[-17,9,3],[-17,10,3],[-16,-7,3],[-16,-6,13],[-16,-5,7],[-16,-4,5],[-16,-3,6],[-16,-2,10],[-16,-1,5],[-16,0,8],[-16,1,4],[-16,2,4],[-16,3,5],[-16,5,3],[-16,7,1],[-16,11,1],[-15,-6,10],[-15,-5,6],[-15,-4,6],[-15,-3,9],[-15,-2,8],[-15,-1,10],[-15,0,5],[-15,1,9],[-15,2,1],[-15,3,7],[-15,4,6],[-15,5,3],[-15,6,1],[-14,-6,4],[-14,-5,7],[-14,-4,11],[-14,-3,2],[-14,-2,5],[-14,-1,8],[-14,0,3],[-14,1,2],[-14,2,2],[-14,3,1],[-14,4,1],[-14,6,1],[-14,8,1],[-13,-5,8],[-13,-4,4],[-13,-3,8],[-13,-2,7],[-13,0,6],[-13,2,5],[-13,3,2],[-13,4,3],[-13,5,1],[-13,9,1],[-13,12,1],[-12,-5,3],[-12,-4,5],[-12,-1,3],[-12,1,2],[-12,5,3],[-11,-3,2],[-11,-2,1],[-11,2,1],[-11,5,1],[-10,-4,1],[-10,-2,1],[-10,-1,3],[-9,-1,1]],
  loose: [[-20,-11,3],[-20,-9,1],[-20,-8,2],[-19,-12,1],[-19,-10,2],[-19,-9,2],[-19,-8,2],[-19,-7,5],[-18,-16,1],[-18,-13,2],[-18,-12,1],[-18,-11,3],[-18,-10,2],[-18,-9,3],[-18,-8,10],[-18,-7,5],[-17,-17,1],[-17,-14,1],[-17,-12,7],[-17,-11,3],[-17,-10,9],[-17,-9,9],[-17,-8,12],[-17,-7,15],[-16,-12,5],[-16,-11,1],[-16,-10,5],[-16,-9,7],[-16,-8,11],[-16,-7,6],[-15,-12,1],[-15,-11,1],[-15,-10,2],[-15,-9,7],[-15,-8,7],[-15,-7,8],[-15,-6,1],[-14,-12,1],[-14,-11,2],[-14,-10,3],[-14,-9,3],[-14,-8,9],[-14,-7,4],[-14,-6,5],[-13,-10,2],[-13,-9,1],[-13,-7,6],[-13,-6,4],[-12,-8,2],[-12,-7,1],[-12,-6,1],[-11,-7,3],[-11,-6,3],[-11,-5,2]],
};
/* The same cores counted against the limit: distance in pc → kind → one pair per step of 0.5 K from 5 K up, [cores over the critical mass, cores over half of it]. Steps left out at the end are [0, 0]. */
export const OVER = {
  260: { bound: [[308,458],[286,436],[267,412],[254,400],[238,383],[223,370],[207,353],[192,343],[181,328],[172,320],[161,308],[151,295],[146,286],[142,276],[135,267],[130,261],[128,254],[118,243],[114,238],[110,232],[109,223],[105,213],[102,207],[100,199],[98,192],[94,186],[90,181],[87,178],[83,172],[80,165],[79,161],[76,156],[75,151],[71,149],[69,146],[66,145],[65,142],[64,140],[60,135],[60,133],[56,130],[54,128],[53,128],[51,123],[50,118],[49,115],[49,114],[47,112],[45,110],[44,109],[42,109]], loose: [[0,16],[0,8],[0,3],[0,2]] },
  415: { bound: [[404,469],[388,469],[369,469],[351,468],[333,468],[322,465],[308,458],[294,444],[278,425],[271,413],[261,404],[252,399],[241,388],[233,377],[223,369],[211,357],[201,351],[192,343],[186,333],[179,327],[174,322],[165,311],[161,308],[154,300],[149,294],[148,287],[145,278],[142,276],[136,271],[134,264],[130,261],[128,256],[126,252],[119,245],[115,241],[114,238],[110,233],[109,230],[109,223],[107,215],[104,211],[102,208],[100,201],[100,198],[98,192],[95,191],[94,186],[91,184],[90,179],[87,178],[83,174]], loose: [[2,128],[0,109],[0,86],[0,64],[0,43],[0,23],[0,16],[0,10],[0,7],[0,3],[0,2],[0,2]] },
};

/* Efficiency per free-fall time in twelve nearby clouds: [cloud, log10 of it, error]. Pokhrel et al. (2021), Table 1, arXiv:2104.04551, CC BY 4.0. */
export const CLOUDS = [
  ['Ophiuchus', -1.44, 0.12],
  ['Perseus', -1.51, 0.13],
  ['Orion A', -2.0, 0.04],
  ['Orion B', -1.77, 0.13],
  ['Aquila North', -1.6, 0.07],
  ['Aquila South', -1.55, 0.03],
  ['NGC 2264', -1.85, 0.09],
  ['S140', -1.57, 0.06],
  ['AFGL 490', -1.7, 0.21],
  ['Cep OB3', -1.52, 0.04],
  ['Mon R2', -1.8, 0.24],
  ['Cygnus X', -1.37, 0.19],
];
/* The same quantity in nearby galaxies, per cent: [size of the patch in pc, median, 16th, 84th percentile, galaxies]. Utomo et al. (2018), Table 1, arXiv:1806.11121; four rows of numbers, cited as facts. */
export const GALAXIES = [[60, 0.63, 0.4, 1.0, 9], [80, 0.72, 0.44, 1.15, 9], [100, 0.7, 0.38, 1.15, 11], [120, 0.71, 0.39, 1.15, 14]];

/* Stars and brown dwarfs within 20 pc of the Sun by initial mass: [from, to, number, error], masses in suns.
 * Kirkpatrick et al. (2024), ApJS 271, 55, Table 18, arXiv:2312.03639, CC BY 4.0. Below 0.1: their 0.02 bins; 0.1–1: their 0.1 bins, unchanged.
 * Above 1 their 0.1 bins are added together here; the error is the larger of the summed errors (as root of squares) and the root of the count. */
export const CENSUS = [
  [0.04, 0.06, 187.7, 13.7],
  [0.06, 0.08, 178.7, 13.4],
  [0.08, 0.1, 150.9, 13.9],
  [0.1, 0.2, 761, 28.9],
  [0.2, 0.3, 511.6, 24.2],
  [0.3, 0.4, 351.7, 20.5],
  [0.4, 0.5, 265.6, 18.2],
  [0.5, 0.6, 214.3, 16.8],
  [0.6, 0.7, 127, 14.1],
  [0.7, 0.8, 94.5, 12.6],
  [0.8, 0.9, 82.2, 11.7],
  [0.9, 1, 71.6, 11],
  [1, 1.2, 105.7, 13.2],
  [1.2, 1.5, 73.6, 11.2],
  [1.5, 2, 52, 9.7],
  [2, 3, 43.5, 9],
  [3, 5, 29.1, 7.6],
  [5, 8, 12.9, 5],
];
/* Salpeter's own points, 1955, Table 2: [log10 mass, log10 ξ], ξ = stars born per step of 1 in log10 mass (his units). ApJ 121, 161; numbers cited as facts. */
export const SALPETER = [[1.23, -3.37], [1.08, -2.9], [0.93, -2.64], [0.78, -2.48], [0.63, -2.28], [0.48, -2], [0.33, -2.02], [0.2, -2.02], [0.09, -1.68], [0, -1.5], [-0.07, -1.4], [-0.14, -1.3], [-0.2, -1.17], [-0.26, -1.03], [-0.32, -0.96], [-0.38, -0.87], [-0.44, -0.8], [-0.5, -0.78]];

/* Turning cores: specific angular momentum J/M in 10²¹ cm²/s, from the 30 cores of Goodman et al. (1993), ApJ 406, 528, Table 2 (typed from the scan; km/s·pc turned into cm²/s).
 * It assumes that the velocity gradient is a steady turn, and J/M = 0.4 Ω R² with R the full width of the core at half its brightness. */
export const TURNING = [8.89, 0.966, 13.1, 8.27, 13.8, 2.99, 2.71, 1.04, 0.577, 1.24, 4.54, 1.62, 5.06, 2.51, 1.03, 0.657, 28, 1.78, 3.05, 3.8, 0.771, 6.23, 7.47, 40.7, 6.05, 7.5, 3.15, 9.2, 7.81, 28.1];
/* Range of angular momentum per gram, cm²/s, log10: [what, from, to]. Belloche (2013), Table 1, arXiv:1305.0627; numbers cited as facts. Different objects, not one star growing older. */
export const LADDER = [['dense cores', 21, 22], ['young disks', 19, 21], ['young pairs', 19, 20], ['young stars', 16, 17], ['the Sun', 15, 15]];

/* Radii of disks, COUNTS per step of 0.2 in log10(radius/au), made here; no licence is stated for the tables, so single values are not kept. `from`: first step (log10 radius = from/5), `mid`: median of the table, au.
 * Orion protostars, dust at 0.87 mm: Tobin et al. (2020), arXiv:2001.04468, VizieR J/ApJ/890/130/table8 (329 entries with a class). Lupus, 22 older disks: Ansdell et al. (2018), arXiv:1803.05923, VizieR J/ApJ/859/21/table3. */
export const DISKS = [
  { name: 'Orion, class 0 (dust)', n: 113, from: 4, counts: [2,1,13,23,29,22,16,4,3], mid: 53.4 },
  { name: 'Orion, class I (dust)', n: 117, from: 5, counts: [4,16,26,31,21,11,4,3,1], mid: 47.8 },
  { name: 'Orion, flat spectrum (dust)', n: 99, from: 4, counts: [1,5,15,34,25,12,6,0,1], mid: 38.7 },
  { name: 'Lupus (dust)', n: 22, from: 7, counts: [1,4,6,7,3,1], mid: 102 },
  { name: 'Lupus (gas)', n: 22, from: 9, counts: [1,5,9,4,3], mid: 194 },
];
