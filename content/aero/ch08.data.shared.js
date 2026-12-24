// Data for AERO 8.1, 8.2, 8.3 and 8.9.
/* Apollo 11: NASA MSFC, Saturn V Launch Vehicle Flight Evaluation Report AS-506, MPR-SAT-FE-69-9 (20 Sept 1969), "actual" columns of
   Tables 4-1, 4-2, 4-5, 6-1, 20-1, 20-3, 20-5, 20-7. US government work, public domain in the USA. https://ibiblio.org/apollo/Documents/lvfea-AS506-Apollo11.pdf
   IMPULSE_1 was read by eye from Fig. 5-3, about ±10 N s/kg. Times in s after range zero, masses in kg, space-fixed speeds in m/s, impulses in N s/kg (= m/s). */
export const APOLLO = {
  masses: { release: [0.3, 2899008], centre: [135.2, 1110189], outboard: [161.63, 827292], second: [166.2, 657459], secondEnd: [548.22, 213888], third: [554.7, 166396], thirdEnd: [699.34, 135182], again: [9858.7, 133883], againEnd: [10203.07, 63189] },
  dropped: [[192.3, 3982, 'interstage'], [197.9, 4042, 'escape tower']],
  impulse1: [[0, 2597], [20, 2615], [40, 2676], [60, 2787], [80, 2899], [100, 2956], [120, 2974], [135, 2980], [161.6, 2981]],
  impulse2: [4169.8, 4170.8, 4165.9, 4157.0, 4162.9], impulse3: 428.7, // the third in lbf s/lbm, that is seconds
  flown: [ // event, t, altitude km, space-fixed speed, degrees above horizontal
    ['centre engine off', 135.2, 44.0, 1979.0, 22.957], ['first stage off', 161.6, 66.1, 2764.1, 19.114], ['centre engine of the second stage off', 460.6, 180.2, 5707.5, 0.897],
    ['second stage off', 548.2, 187.3, 6916.1, 0.608], ['third stage off, in orbit', 699.3, 191.1, 7791.2, 0.015],
  ],
  parked: { speed: 7793.1, h: 191.1 }, left: { speed: 10841.0, h: 320.9, angle: 6.913 },
  thrust2: 5141516, // N, second stage, 61 s after its start signal
  stages: [ // full, and at cutoff with what was left in it
    { key: 'one', name: 'first stage, S-IC', full: 2239381, empty: 168015 }, { key: 'two', name: 'second stage, S-II', full: 479112, empty: 43564 }, { key: 'three', name: 'third stage, S-IVB', full: 118764, empty: 15557 },
  ],
};
/* Six launch budgets in m/s: Humble, Henry & Larson, Space Propulsion Analysis and Design (1995), Table 2.10, as quoted on slide 8 of J. M. Seitzman, Vehicle Acceleration
   (Georgia Tech AE4451). Numbers only. https://seitzman.gatech.edu/classes/ae4451/vehicle_acceleration.pdf */
export const BUDGETS = [['Ariane 44L', 7802, 1576, 135, 38, -413, 9138], ['Atlas I', 7946, 1395, 110, 167, -375, 9243], ['Delta 7925', 7842, 1150, 136, 33, -347, 8814], ['Space Shuttle', 7794, 1222, 107, 358, -395, 9086], ['Saturn V', 7798, 1534, 40, 243, -348, 9267], ['Titan IV', 7896, 1442, 156, 65, -352, 9207]].map(([name, orbit, gravity, drag, steering, spin, total]) => ({ name, orbit, gravity, drag, steering, spin, total }));
/* Tsiolkovsky 1903, sections 22 and 26, in NASA TT F-237 (1965), reprinted in Exploring the Unknown I, NASA SP-4407, pp. 69 and 71; copied from the page images.
   Explosives / rocket without them, speed in m/s with 5700 m/s, share of the energy that reaches the rocket. */
export const TABLE_1903 = [[0.1, 543, 0.09], [0.2, 1037, 0.165], [0.3, 1493, 0.223], [0.4, 1915, 0.282], [0.5, 2308, 0.328], [1, 3920, 0.48], [2, 6260, 0.6], [3, 7880, 0.64], [4, 9170, 0.65], [5, 10100, 0.64], [6, 11100, 0.63], [7, 11800, 0.62], [8, 12500, 0.6], [9, 13100, 0.59], [10, 13650, 0.58], [19, 17100, 0.47], [20, 17330, 0.46], [30, 19560, 0.39], [50, 22400, 0.31], [100, 26280, 0.21], [193, 30038, 0.144]];
