// AERO 7.7–7.9 data. All from works of the United States government or numbers cited one by one; sources in the lessons.
// HYSHOT: burner wall pressure ÷ calculated burner entrance pressure against distance along the burner (mm), windward side, HyShot 2, 30 July 2002.
// Read by eye off figure 14 of Hass, Smart & Paull (AIAA 2005-3354), about ±0.03. fuelled: flight times 538.179 and 538.805 s; plain: 538.103 and 538.734 s.
export const HYSHOT = {
  x: [103, 125, 147, 169, 191, 213, 235, 257, 279, 301],
  fuelled: [[1.35, 1.49, 1.7, 1.5, null, 1.85, 2.01, 2.07, 2.16, 2.46], [1.27, 1.52, 1.68, 1.73, null, 1.9, 2.15, 2.13, 2.15, 2.48]],
  plain: [[1.37, 1.43, 1.37, 1.37, 1.48, 1.46, 1.49, 1.44, 1.5, 1.5], [1.28, 1.41, 1.27, 1.28, 1.4, 1.36, 1.44, 1.37, 1.39, 1.44]],
  entrance: { T: (1328.2 + 1287) / 2, M: (2.563 + 2.636) / 2, phi: (0.3419 + 0.3254) / 2 }, // table 3 of the paper, mean of the two fuelled times
  lee: { T: (936.97 + 929.5) / 2, M: (3.414 + 3.43) / 2, phi: (0.3331 + 0.3219) / 2 }, 
  ratio: { wind: 2.5 / 1.45, lee: 1.52 / 1.15 }, printed: { wind: 1.78, lee: 1.37 }, // with ÷ without fuel at the end, from the pressures on pp. 12–13; the paper prints 1 + the difference of the two rises
};
// MIX: theoretical performance at 1000 psia, expanded to 14.7 psia, equilibrium kept in the nozzle. NASA SP-125 (Huzel & Huang), tables 1-7 to 1-10, 31 of the roughly 78 rows that give a molar mass (one or two mixtures of the main pairs).
// [oxidiser, fuel, mass ratio, bulk density g/cm³, chamber °F, molar mass g/mol, c* ft/s, thrust coefficient, impulse s]
export const MIX = [
  ['nitric acid', 'UDMH', 2.99, 1.26, 5340, 23.7, 5490, 1.619, 276], ['nitric acid', 'hydrazine', 1.47, 1.28, 5090, 20.8, 5690, 1.602, 283], ['nitric acid', '50/50 hydrazine–UDMH', 2.2, 1.27, 5250, 22.4, 5580, 1.61, 279], ['nitric acid', 'hydyne', 3.11, 1.31, 5295, 24.1, 5425, 1.62, 273], ['nitric acid', 'kerosene', 4.8, 1.35, 5355, 25.8, 5275, 1.636, 268],
  ['peroxide', 'UDMH', 4.54, 1.24, 4800, 21.7, 5530, 1.62, 278], ['peroxide', 'hydrazine', 2.17, 1.26, 4675, 19.5, 5655, 1.604, 282], ['peroxide', 'kerosene', 7.35, 1.3, 4785, 22.1, 5405, 1.627, 273],
  ['N₂O₄', 'UDMH', 2.61, 1.18, 5685, 23.6, 5650, 1.624, 285], ['N₂O₄', 'hydrazine', 1.34, 1.22, 5390, 20.9, 5845, 1.61, 292], ['N₂O₄', '50/50 hydrazine–UDMH', 2, 1.21, 5590, 22.6, 5725, 1.62, 288], ['N₂O₄', 'hydyne', 2.71, 1.22, 5650, 24.1, 5580, 1.626, 282], ['N₂O₄', 'kerosene', 4.04, 1.25, 5745, 25.7, 5440, 1.636, 276],
  ['chlorine trifluoride', 'hydrazine', 2.77, 1.51, 6550, 23.2, 5995, 1.582, 294], ['chlorine trifluoride', 'UDMH', 3.03, 1.38, 6305, 25.8, 5630, 1.602, 280], ['chlorine trifluoride', 'kerosene', 3.2, 1.41, 5890, 29.1, 5140, 1.618, 258], ['chlorine trifluoride', 'kerosene', 12.8, 1.68, 5735, 37, 4535, 1.636, 230],
  ['oxygen', 'kerosene', 2, 0.998, 5760, 21.1, 5898, 1.605, 294], ['oxygen', 'kerosene', 2.4, 1.012, 6100, 22.8, 5953, 1.62, 300], ['oxygen', 'kerosene', 2.56, 1.02, 6150, 23.3, 5920, 1.632, 300], ['oxygen', 'kerosene', 2.73, 1.03, 6200, 23.9, 5865, 1.642, 299],
  ['oxygen', 'ammonia', 1.3, 0.88, 5055, 19.3, 5920, 1.608, 296], ['oxygen', '95% alcohol', 1.73, 0.99, 5640, 24.1, 5605, 1.648, 287], ['oxygen', 'hydrazine', 0.9, 1.07, 5660, 19.3, 6235, 1.618, 313], ['oxygen', 'UDMH', 1.65, 0.98, 6010, 21.3, 6115, 1.631, 310],
  ['oxygen', 'hydrogen', 4.02, 0.28, 4935, 10, 7980, 1.578, 391], ['oxygen', 'hydrogen', 19.5, 0.65, 4960, 23.4, 5300, 1.61, 265],
  ['fluorine', 'hydrazine', 2.3, 1.31, 7955, 19.4, 7245, 1.615, 363], ['fluorine', 'ammonia', 3.29, 1.18, 7715, 19.3, 7155, 1.605, 357], ['fluorine', 'hydrogen', 7.6, 0.45, 6505, 11.8, 8365, 1.578, 410], ['fluorine', 'hydrogen', 23.7, 0.82, 8230, 18.5, 7515, 1.592, 372],
];
// ENGINES: [name, impulse s, thrust N, kind, where]; what each engine is stands in the scope of the lesson. kind: flight = worked out from flight measurements, bench = ground tests, table = NASA's table of engines in use, maker = the maker's sheet, ideal = calculated without losses.
export const LB = 4.4482216;
export const ENGINES = [
  ['Shuttle solid motor', 268, (296.18e6 * LB) / 122.4, 'flight', 'vacuum'],
  ['LR87, one chamber', 289, 236400 * LB, 'table', 'altitude'],
  ['F-1 (kerosene)', 315, 1748000 * LB, 'table', 'altitude'],
  ['J-2 (hydrogen)', 423, 230000 * LB, 'table', 'altitude'],
  ['RS-25 (hydrogen)', 452.3, 512300 * LB, 'maker', 'vacuum'],
  ['NERVA reactor', 800, null, 'bench', 'corrected to vacuum'],
  ['Pewee 1 reactor', 901, null, 'ideal', 'vacuum, no losses'],
  ['NSTAR ion, 0.52 kW', 2200, 0.022, 'bench', 'vacuum tank'],
  ['NSTAR ion, 2.3 kW', 3300, 0.094, 'bench', 'vacuum tank'],
];
// ROCKETS: NASA SP-8120 (1976), table I: [name, chamber pressure psia, throat in², exit in², thrust at altitude lbf, thrust at sea level lbf or null, chamber note]. RS-25: L3Harris sheet (area ratio 69, 2994 psia); its areas are worked out here from the two thrusts.
const SSME = (512300 - 418000) / 14.69595;
export const ROCKETS = {
  'F-1': { pc: 983, At: 961.4, Ae: 15400, vac: 1748000, sea: 1522000, ground: 'It flew from the ground.' },
  'H-1': { pc: 705, At: 205, Ae: 1630, vac: 228800, sea: 204300, ground: 'It flew from the ground.' },
  LR87: { pc: 783, At: 182.56, Ae: 1461.6, vac: 236400, sea: 214400, ground: 'It flew from the ground. (One of its two chambers.)' },
  'J-2': { pc: 725, At: 169.6, Ae: 4656.6, vac: 230000, sea: null, ground: 'On the ground it did, and side loads broke parts.' },
  RL10: { pc: 400, At: 20.75, Ae: 1182.75, vac: 15000, sea: null, ground: 'It flew only high up.' },
  'RS-25': { pc: 2994, At: SSME / 69, Ae: SSME, vac: 512300, sea: 418000, ground: 'It starts on the ground.' },
};
