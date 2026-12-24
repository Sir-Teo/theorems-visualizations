// Data for EM 8.1, 8.2, 8.3 and 8.7. Measured numbers only, retyped; no figure and no text of a source is shipped.

// MAGNETS: N. Derby and S. Olbert, Cylindrical magnets and ideal solenoids (arXiv:0909.3880), Table II. Six cylinders, all 12.7 mm (half an inch) in diameter:
// [length / diameter, mass in g, moment in A m²]. The authors found each moment by fitting readings of a small magnetometer along the axis. Numbers cited as facts.
export const MAGNETS = [[1, 12.1, 1.76], [1.5, 17.9, 2.36], [2, 23.8, 3.23], [3, 36.4, 5.0], [4, 48.2, 6.37], [1, 12.9, 1.17]];
export const MAGNET_D = 12.7e-3;

// MATTER: volume susceptibility χ (SI) with what is needed to change units and to count electrons: density g/cm³, molar mass g/mol, electrons per formula unit.
// water: −9.032e-6 at 20 °C, as cited in arXiv:2104.03201; copper and diamond: Haus and Melcher, Electromagnetic Fields and Energy, Table 9.4.1 (no temperature given);
// bismuth: Pierre Curie 1895 (Œuvres, 1908), −1.355e-6 per gram (cgs) at 20 °C and −0.038e-6 when molten (the reprint has 0,38, a misprint); graphite, field across the layers: −5e-4,
// a typical value put into a calculation in arXiv:1904.09741. Densities and molar masses are standard values added by us, not taken from these sources.
const cgsMass = (x, rho) => x * 4 * Math.PI * rho;
export const MATTER = {
  water: { name: 'water', chi: -9.032e-6, rho: 0.9982, molar: 18.015, z: 10, unit: 'molecule' },
  diamond: { name: 'diamond', chi: -2.2e-5, rho: 3.51, molar: 12.011, z: 6, unit: 'atom' },
  copper: { name: 'copper', chi: -1.0e-5, rho: 8.96, molar: 63.546, z: 29, unit: 'atom' },
  bismuth: { name: 'bismuth', chi: cgsMass(-1.355e-6, 9.78), rho: 9.78, molar: 208.98, z: 83, unit: 'atom' },
  molten: { name: 'molten bismuth', chi: cgsMass(-0.038e-6, 10.05), rho: 10.05, molar: 208.98, z: 83, unit: 'atom' },
  graphite: { name: 'graphite', chi: -5e-4, rho: 2.26, molar: 12.011, z: 6, unit: 'atom' },
};

// OXYGEN: Pierre Curie, Propriétés magnétiques des corps à diverses températures (1895), second series, table on p. 277 of the Œuvres (1908), in the order of the run.
// [temperature in °C, mass susceptibility in 1e-6 cm³/g (cgs)]. Third entry 1: the reprint has 61,2 at 249 °C, but its own column of differences (+1,6 over 64,6) needs 66,2. Public domain.
export const OXYGEN = [[20.5, 114.8], [75, 98], [138, 82.8], [188, 74.7], [249, 66.2, 1], [306, 59.6], [362, 54.0], [411, 50.1], [452, 46.9], [188, 74.5], [21.2, 114.7]];

// ERBIUM: W. J. de Haas, E. C. Wiersma and W. H. Capel, The determination of the susceptibility of erbium sulphate at low temperatures, Proc. KNAW 32 (1929), Tables I and II (p. 743),
// typed from the page image (https://dwc.knaw.nl/DL/publications/PU00015767.pdf). Powder of Er2(SO4)3·8H2O.
// warm: [T in K, mass susceptibility in 1e-3 cm³/g (cgs)]. cold: T in K, then [H in kilo-oersted, moment per gram in emu/g (= A m²/kg)].
export const ERBIUM = {
  molar: (2 * 167.259 + 3 * 96.06 + 8 * 18.015) / 2, // grams that hold one mole of erbium ions
  warm: [[285.0, 0.092], [247.4, 0.1079], [226.6, 0.117], [211.7, 0.1257], [194.2, 0.1353], [169.5, 0.1527], [161.59, 0.1602], [153.43, 0.1699], [135.82, 0.1915], [77.31, 0.3341], [73.5, 0.3509], [69.64, 0.3691], [63.83, 0.4002], [20.34, 1.192], [18.43, 1.3], [16.53, 1.435], [14.34, 1.624]],
  cold: [[20.34, [[17.2, 20.42], [16.5, 19.5], [14, 16.84], [11.7, 14.02], [8.2, 9.73]]], [18.43, [[17.2, 22.33], [16.5, 21.42], [14, 18.26], [11.7, 15.33], [8.2, 10.6]]], [16.53, [[17.2, 24.68], [16.5, 23.94], [14, 20.47], [11.7, 17.04], [8.2, 11.77]]], [14.34, [[16.5, 26.91], [14, 22.69], [11.7, 18.97], [8.2, 13.27]]]],
};

// LINEAR: volume susceptibilities (SI), Haus and Melcher, Table 9.4.1 (no temperature, pressure or field given); bismuth and water as in MATTER.
export const LINEAR = { copper: ['copper', -1.0e-5], water: ['water', MATTER.water.chi], bismuth: ['bismuth', MATTER.bismuth.chi], air: ['air', 3.6e-7], aluminium: ['aluminium', 2.2e-5], platinum: ['platinum', 3.6e-4] };

// IRON: W. S. Franklin and S. S. Clark, A Normal Curve of Magnetization of Iron, Physical Review 8 (1899), pp. 308–309, one annealed iron wire, [H in oersted, B in gauss]
// (https://zenodo.org/records/1794305, marked CC0). ordinary: Table III, from a neutral state; one digit of 5755 is broken in the scan. alternating: Table I, an alternating field was slowly
// taken to zero at each step while H stayed on. shaken: Table II, the wire was made to vibrate strongly at each step.
const pairs = (H, B) => H.map((h, i) => [h, B[i]]);
export const IRON = {
  ordinary: pairs([0.47, 0.64, 0.96, 1.28, 1.6, 1.92, 2.31, 2.56, 3.2, 3.83, 5.11, 6.39, 7.67, 8.95, 10.22, 11.5, 12.9, 15.3, 18.0, 20.7, 23.1, 26.3, 32.3, 36.5], [116, 126, 223, 426, 609, 870, 1353, 1672, 2723, 3824, 5755, 7260, 8260, 9170, 9870, 10450, 11010, 11710, 12400, 12950, 13290, 13770, 14260, 14650]),
  shaken: pairs([0.13, 0.26, 0.38, 0.51, 0.64, 0.77, 0.9, 1.04, 1.16, 1.28, 1.92, 2.57, 3.23, 3.9, 4.52, 5.18, 5.82, 7.03, 8.95, 11.6, 12.8, 16, 19.4, 22.5, 25.8, 37.6], [29, 116, 184, 251, 319, 367, 445, 512, 628, 725, 1350, 2220, 3480, 4780, 5790, 6780, 7480, 8490, 9850, 11150, 11590, 12510, 13330, 13800, 14200, 15190]),
  alternating: pairs([0.01, 0.06, 0.1, 0.19, 0.32, 0.64, 0.89, 1.28, 1.92, 2.57, 3.85, 5.23, 6.4, 7.67, 10.2, 12.8, 15.6, 19.1, 24.0], [116, 608, 965, 1620, 2500, 3940, 4770, 5790, 6870, 7650, 8840, 9790, 10440, 11000, 11900, 12650, 13100, 13700, 14300]),
};
