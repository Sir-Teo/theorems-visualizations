// DG 7.5: measured catenoids. Our own reading of numbers, no figure or table copied.
// Soap film: M. Ito, T. Sato, arXiv:0711.3256, Fig. 7, twelve dots read at 300 dpi; reading error about ±0.005 in both numbers.
// [neck / R, separation / R, state]: 'film' = catenoid, 'late' = momentary, during the collapse, 'gone' = two flat discs.
export const FILM = [
  [1.006, 0.108, 'film'], [0.995, 0.014, 'film'], [0.991, 0.365, 'film'], [0.94, 0.707, 'film'], [0.901, 0.87, 'film'], [0.85, 1.023, 'film'],
  [0.794, 1.132, 'film'], [0.76, 1.199, 'film'], [0.718, 1.254, 'film'], [0.648, 1.287, 'film'], [0.445, 1.309, 'late'], [0.003, 1.325, 'gone'],
];
export const READING = 0.005;
// J. Plateau, Statique expérimentale (1873), §111: rings of 7 cm, film collapses at about 46 mm.
export const PLATEAU = { diameter: 70, collapse: 46 };
// 7.10: share of the area lost after 50 steps from Enneper's film with a push of 0.2, on the mesh of the view; used only to choose the range of the plot (tests recompute it).
export const DROP = { 1.1: 0.007, 1.15: 0.015, 1.2: 0.026, 1.25: 0.039, 1.3: 0.053, 1.35: 0.069, 1.4: 0.085, 1.45: 0.102, 1.5: 0.118, 1.55: 0.135, 1.6: 0.152 };
// 7.10: four unit wires (edges of a regular tetrahedron), m × m cells: area of the meshed simple saddle, and of the film after 8 full steps from it.
// Computed with film(squareMesh(TETRA, m), 1).at(8) in ch07b.model.shared.js; the tests recompute them.
export const MESH_AREAS = [
  { m: 4, saddle: 0.6541123, film: 0.6537314 }, { m: 6, saddle: 0.6464916, film: 0.6459354 }, { m: 8, saddle: 0.6438242, film: 0.6431922 }, { m: 12, saddle: 0.6419189, film: 0.6412213 }, { m: 16, saddle: 0.6412520, film: 0.6405276 }, { m: 24, saddle: 0.6407757, film: 0.6400301 }, { m: 32, saddle: 0.6406090, film: 0.6398556 },
];
