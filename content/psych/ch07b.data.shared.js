// Data for PSYCH 7.4 and 7.5.
// WALKER. Source: C. Schreiber and F. Moissenet, A multimodal dataset of human gait at different walking speeds, Scientific Data 6 (2019); data figshare,
// https://doi.org/10.6084/m9.figshare.7734767, Creative Commons Attribution 4.0 (https://creativecommons.org/licenses/by/4.0/), licence as recorded by DataCite.
// Changes made for this atlas: one step cycle (1.01 s) of one trial was cut out; 12 points were formed from skin markers (elbow, wrist, knee and ankle are the middle of
// two markers; shoulder and hip are one marker each); the forward walk was taken out; each coordinate was fitted with four harmonics (rms error 2.0 mm in space); the sideways
// axis was reversed to give a right-handed frame, so that the left of the body is on its left. No person can be identified from these numbers.
// Each row: x (forward), y (to the walker's left), z (up) in mm; per axis [a0, a1, b1, a2, b2, a3, b3, a4, b4], position = a0 + sum of a_h cos(2 pi h t) + b_h sin(2 pi h t), t in cycles.
export const CYCLE = 1.01; // seconds
export const SPEED = 1.33; // metres per second, forward walk taken out
export const WALKER = {
  L_shoulder: [[12.8, -14.5, 6.6, -0.2, 4.8, 1.0, 0.2, 0.2, -0.5], [-13.2, -4.1, 23.3, 0.3, 1.6, -0.5, 1.9, 0.2, 0.5], [1319.1, -6.9, 4.5, -16.0, -11.5, -0.9, 0.3, -0.4, 0.5]],
  L_elbow: [[-17.8, -60.7, 19.4, -1.7, 5.5, -0.9, 2.4, 0.3, 0.5], [34.6, -21.9, 28.0, 1.5, 0.3, -0.6, 0.3, -0.5, 0.5], [1021.4, -3.2, 3.6, -13.2, -13.5, -0.6, -0.1, -0.2, 0.2]],
  L_wrist: [[82.6, -147.4, 31.3, -1.9, 8.8, -0.6, 2.8, -0.6, 2.4], [63.4, 16.1, 23.5, -4.4, 2.6, 0.5, 1.0, 0.2, 0.4], [824.5, -40.3, 7.8, -0.6, -14.8, -1.8, -0.8, -0.4, 0.6]],
  L_hip: [[18.1, 27.0, 10.5, -13.5, 12.2, 0.9, -0.4, -1.9, 1.4], [-10.3, -12.5, 21.9, 0.9, 0.6, -1.7, 0.2, -0.8, 0], [784.0, -3.6, 4.5, -11.8, -8.5, -6.1, 1.7, -0.2, 1.6]],
  L_knee: [[58.4, 152.5, -4.6, -29.2, 8.6, -3.5, 11.4, -3.6, 1.9], [-98.0, -8.4, -3.3, -6.0, 2.6, -0.2, -0.5, -1.4, 1.1], [434.7, 6.6, 5.3, -1.9, -8.4, -8.2, 2.7, -0.8, 4.4]],
  L_ankle: [[-54.4, 285.6, 88.1, 39.8, -31.1, 14.5, -4.5, 3.5, -6.6], [-132.4, 2.0, -9.0, -1.8, 2.5, 0.6, -2.3, -0.2, 0.1], [106.2, -27.0, -49.1, -19.2, 19.7, 10.5, 7.6, 4.8, -2.1]],
  R_shoulder: [[37.9, 16.4, -9.4, -3.6, 6.2, 0, 1.1, -0.4, -0.6], [-373.0, -3.0, 22.3, 0.8, 0.6, -1.1, 2.4, 0.3, 0.4], [1301.8, 3.9, 1.8, -16.1, -11.5, -0.3, -0.2, -0.4, 0.6]],
  R_elbow: [[-12.2, 59.1, -17.7, -2.9, 1.5, 1.4, -2.4, 0.4, -1.2], [-407.7, -30.6, 30.0, -1.4, 5.5, -0.1, 1.3, -0.4, 1.5], [993.4, 0.4, 1.5, -14.1, -12.5, -0.6, -0.5, -0.4, 0.2]],
  R_wrist: [[87.6, 120.1, -22.8, 5.9, -8.8, 1.7, -1.7, 0.9, -2.1], [-441.5, -20.1, 30.0, 0.1, 5.9, -1.0, 0.7, -0.2, 0.7], [803.6, 31.9, -3.2, -3.9, -19.0, 2.3, -2.9, 0.2, -0.9]],
  R_hip: [[6.4, -22.5, -6.0, -11.7, 15.5, -0.3, 0.8, -1.5, 1.7], [-364.8, -10.0, 23.4, -2.2, 0.4, -2.4, 0.1, -0.1, -0.3], [774.4, 2.7, -0.5, -11.4, -10.0, 4.4, -1.6, 0.1, 0.8]],
  R_knee: [[61.5, -145.2, 14.0, -31.9, 9.5, 3.4, -10.1, -4.4, 1.7], [-274.4, -8.8, -1.4, 2.8, -1.2, 0.8, 0.8, 0.5, 0.1], [431.8, -9.4, 0.5, -3.0, -10.7, 8.2, -2.6, -0.9, 3.7]],
  R_ankle: [[-44.1, -287.4, -68.8, 31.6, -34.7, -10.7, 4.7, 2.1, -6.7], [-245.3, -0.2, -8.1, -0.9, -1.3, 0.9, -2.5, 0.7, 0], [109.8, 25.3, 51.7, -15.3, 19.6, -12.4, -3.8, 2.9, -4.3]],
};

// KOZLOWSKI & CUTTING 1977, Table 3 (experiment 5): percent of judgements that named the sex given for the walker. Four walkers (their numbers 1, 2, 4, 6); 259 viewers.
// The recordings of walker 1 were lost for three sets (null). `mean` is printed in the table; the first would be 53 from the rounded cells. Numbers cited from the article, https://doi.org/10.3758/BF03198740.
export const LIGHTS = [
  { key: 'ankles', name: 'ankles only', show: ['ankle'], by: [null, 61, 60, 39], mean: 54 },
  { key: '+ hips', name: 'ankles and hips', show: ['ankle', 'hip'], by: [null, 59, 55, 55], mean: 56 },
  { key: '+ knees', name: 'ankles, knees and hips', show: ['ankle', 'knee', 'hip'], by: [null, 62, 42, 62], mean: 55 },
  { key: 'arms', name: 'shoulders, elbows and wrists', show: ['shoulder', 'elbow', 'wrist'], by: [53, 62, 65, 65], mean: 61 },
  { key: '+ hips', name: 'shoulders, elbows, wrists and hips', show: ['shoulder', 'elbow', 'wrist', 'hip'], by: [59, 69, 69, 84], mean: 70 },
  { key: 'no knees', name: 'all but the knees', show: ['shoulder', 'elbow', 'wrist', 'hip', 'ankle'], by: [59, 72, 66, 72], mean: 67 },
  { key: 'all', name: 'all joints', show: ['shoulder', 'elbow', 'wrist', 'hip', 'knee', 'ankle'], by: [60, 77, 67, 78], mean: 70 },
];
// Published percent correct (chance is 50): Kozlowski & Cutting 1977 (tables 1 and 3), Pollick et al. 2005 (abstract; 21 experiments), Asanoi & Oda 2022 (abstract).
export const STUDIES = [
  { name: '1977, still', value: 46, kind: 'people' }, { name: '1977, 30 viewers', value: 63, kind: 'people' }, { name: '1977, 259 viewers', value: 63, kind: 'people' },
  { name: '2005, side view', value: 66, kind: 'people' }, { name: '2005, other views', value: 71, kind: 'people' }, { name: '2005, ideal', value: 79, kind: 'ideal' },
  { name: '2022, ten men', value: 62.9, kind: 'people' }, { name: '2022, 11 women', value: 57, kind: 'people' },
];

// PLAIDS. Judged direction of type II plaids, in degrees away from the true direction, against the angle between the two gratings. Data of Burke & Wenderoth 1993,
// read by eye here (about ±1 degree) from Fig. 5e of Weiss, Simoncelli & Adelson 2002, https://doi.org/10.1038/nn858. That figure's curve for the vector average
// (25 degrees at a separation of 10, 21.5 at 40) is met if the mean normal lies 25 degrees from the true direction; the figure does not print this number.
export const PLAIDS = { apart: [10, 20, 30, 40], judged: [17, 8, 6, 3], middle: 25 };
