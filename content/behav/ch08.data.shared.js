// Data for BEHAV 8.1, 8.2, 8.7 and 8.8. All values typed from the published tables named beside them.

/** 8.2. Reisch & Sunstein 2016, Do Europeans like nudges?, Judgment and Decision Making 11(4), 310–325, Table 2 (licence CC BY 3.0).
 *  Per cent who approve of a hypothetical policy; first two weeks of September 2015; 1,000–1,022 people per country, UK 2,033; unweighted.
 *  `kind` is the authors' own order of increasing intrusiveness (their section 2.4); names and one-line descriptions are shortened here. */
export const COUNTRIES = [['IT', 'Italy'], ['UK', 'the UK'], ['FR', 'France'], ['DE', 'Germany'], ['HU', 'Hungary'], ['DK', 'Denmark']];
export const KINDS = ['government campaigns', 'information that sellers must give', 'defaults and arranged choices', 'hidden messages', 'other mandates'];
export const POLICIES = [
  { n: 7, kind: 0, name: 'healthy food for children', ok: [89, 88, 89, 90, 82, 82], says: 'a public campaign giving parents information for healthier choices' },
  { n: 6, kind: 0, name: 'phones at the wheel', ok: [87, 88, 86, 82, 76, 81], says: 'a public campaign with vivid pictures against distracted driving' },
  { n: 12, kind: 0, name: 'health spots in cinemas', ok: [77, 67, 66, 63, 40, 35], says: 'cinemas must run messages against smoking and overeating' },
  { n: 1, kind: 1, name: 'calorie labels', ok: [86, 85, 85, 84, 74, 63], says: 'chain restaurants must show calories' },
  { n: 10, kind: 1, name: 'salt warnings', ok: [83, 88, 90, 73, 69, 69], says: 'very salty products must carry a warning' },
  { n: 2, kind: 1, name: 'traffic lights on food', ok: [77, 86, 74, 79, 62, 52], says: 'food must carry a green, yellow or red label' },
  { n: 3, kind: 2, name: 'green power, encouraged', ok: [76, 65, 61, 69, 72, 63], says: 'suppliers are encouraged to enrol customers in green energy, who may opt out' },
  { n: 13, kind: 2, name: 'green power, required', ok: [74, 65, 57, 67, 65, 55], says: 'suppliers must enrol customers in green energy, who may opt out' },
  { n: 5, kind: 2, name: 'healthy food up front', ok: [78, 74, 85, 63, 59, 48], says: 'large grocery stores must put the healthiest food in a prominent place' },
  { n: 4, kind: 2, name: 'organ donor: yes or no', ok: [72, 71, 62, 49, 54, 62], says: 'people must say whether they want to be donors when they get a driving licence' },
  { n: 9, kind: 2, name: 'airline carbon fee', ok: [40, 46, 34, 43, 18, 35], says: 'airlines must add about €10 per ticket, unless the passenger objects' },
  { n: 11, kind: 2, name: '€50 to the Red Cross', ok: [48, 25, 29, 23, 37, 14], says: 'tax returns assume a gift of €50, unless the taxpayer objects' },
  { n: 8, kind: 3, name: 'subliminal cinema ads', ok: [54, 49, 40, 42, 37, 25], says: 'cinemas must show messages too quick to notice, against smoking and overeating' },
  { n: 14, kind: 4, name: 'no sweets at the till', ok: [54, 82, 75, 69, 44, 57], says: 'supermarket chains must keep cashier areas free of sweets' },
  { n: 15, kind: 4, name: 'one meat-free day', ok: [72, 52, 62, 55, 46, 30], says: 'public canteens must have one day a week without meat' },
];

/** 8.1. Garnett et al. 2019, PNAS: modelled share of meals sold (%) that were vegetarian, with 25% and 50% of the options vegetarian, and 95% intervals. */
export const COLLEGES = {
  A: { how: 'observed', meals: 51251, at: [[25, 24.1, 22.5, 25.7], [50, 39.0, 36.7, 41.3]] },
  B: { how: 'observed', meals: 35681, at: [[25, 18.4, 16.8, 20.1], [50, 32.9, 30.6, 35.4]] },
  C: { how: 'experiment', meals: 7712, at: [[25, 19.1, 15.1, 23.9], [50, 26.9, 21.5, 33.1]] },
};

/** 8.7. Chetty, Looney & Kroft, NBER w13330 (2007), Table 3: mean units sold per category and week, [mean, standard error]. */
export const TAGS = {
  tagged: { before: [25.17, 0.37], after: [23.87, 1.02] }, untagged: { before: [26.48, 0.22], after: [27.32, 0.87] },
  otherTagged: { before: [27.94, 0.30], after: [28.19, 1.06] }, otherUntagged: { before: [30.57, 0.24], after: [30.76, 0.72] },
  // Published differences with their standard errors: after − before; the same minus the other products; the same minus the other stores.
  effect: { one: [-1.30, 0.92], two: [-2.14, 0.64], three: [-2.20, 0.58] }, mean: 29.01, tax: 7.375, elasticity: [1.59, 0.11],
};
/** The same paper, Table 7: response of beer drinking to log(1 + tax), [coefficient, standard error]. */
export const BEER = { plain: { excise: [-0.87, 0.17], sales: [-0.20, 0.30] }, cycle: { excise: [-0.91, 0.17], sales: [0, 0.30] } };

/** 8.8. Einav, Klopack & Mahoney, version of 7 June 2024, Tables 1 and 2: [persistence of the taste, share who decide in a month, taste at sign-up, published revenue ratio]. */
export const SERVICES = { A: [0.985, 0.110, 0.858, 2.12], B: [0.845, 0.182, 0.004, 3.26], C: [0.947, 0.264, 1.530, 1.54], D: [1.019, 0.089, 1.377, 1.60], E: [0.998, 0.128, 2.500, 1.41], F: [0.980, 0.092, 1.913, 1.87], G: [0.943, 0.503, 3.900, 1.14], H: [1.000, 0.097, 3.122, 1.40], I: [1.053, 0.044, 0.467, 2.20], J: [0.822, 0.281, 0.163, 2.31] };

/** 8.8. Help with the US student-aid form (Bettinger, Long, Oreopoulos & Sanbonmatsu; J-PAL summary): control group (%) and gain (points). */
export const AID = [
  { key: 'form', who: 'dependent students', what: 'sent the aid form', base: 39.9, gain: 15.7 },
  { key: 'enrol', who: 'dependent students', what: 'enrolled in college', base: 34.2, gain: 8.1 },
  { key: 'adultform', who: 'adults who had not been to college', what: 'sent the aid form', base: 16.1, gain: 26.7 },
  { key: 'adultenrol', who: 'adults who had not been to college', what: 'enrolled in college', base: 9.5, gain: 1.5 },
];

/** 8.8. Computed here with keepPaying(): extra revenue (%) because subscribers do not decide every month. Entry m: everybody must decide every m months; entry 0: no such rule. */
export const EXTRA = {
  A: [112.9, 0, 17.8, 30.7, 40.8, 49.1, 56, 61.9, 67, 71.4, 75.2, 78.6, 81.6, 84.3, 86.7, 88.8, 90.7, 92.4, 94, 95.4, 96.7, 97.8, 98.8, 99.8, 100.7],
  B: [225.6, 0, 43.4, 74.6, 98.7, 117.7, 133.1, 145.7, 156.1, 164.8, 172.1, 178.3, 183.5, 188.1, 192, 195.4, 198.4, 201, 203.3, 205.3, 207.2, 208.8, 210.2, 211.6, 212.7],
  C: [54.4, 0, 12.8, 21.3, 27.3, 31.9, 35.4, 38.2, 40.5, 42.3, 43.8, 45, 46.1, 47, 47.7, 48.4, 48.9, 49.4, 49.9, 50.2, 50.6, 50.9, 51.2, 51.4, 51.6],
  D: [60.4, 0, 10, 17, 22.4, 26.8, 30.4, 33.5, 36.2, 38.5, 40.5, 42.3, 43.9, 45.3, 46.6, 47.7, 48.7, 49.7, 50.5, 51.3, 52, 52.6, 53.2, 53.7, 54.2],
  E: [41.8, 0, 7.2, 12.2, 16, 19.1, 21.7, 23.8, 25.7, 27.3, 28.6, 29.8, 30.9, 31.8, 32.7, 33.4, 34.1, 34.7, 35.2, 35.7, 36.1, 36.5, 36.9, 37.2, 37.5],
  F: [86.6, 0, 11.4, 19.8, 26.6, 32.3, 37.1, 41.4, 45.1, 48.4, 51.3, 54, 56.3, 58.5, 60.4, 62.2, 63.8, 65.3, 66.6, 67.9, 69.1, 70.1, 71.1, 72, 72.9],
  G: [14.4, 0, 4.9, 7.6, 9.2, 10.2, 11, 11.5, 12, 12.3, 12.5, 12.8, 12.9, 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.6, 13.7, 13.7, 13.8, 13.8, 13.9],
  H: [40.5, 0, 6, 10.3, 13.6, 16.4, 18.7, 20.7, 22.5, 24, 25.4, 26.5, 27.6, 28.6, 29.5, 30.3, 31, 31.6, 32.2, 32.7, 33.3, 33.7, 34.1, 34.5, 34.9],
  I: [120.1, 0, 18.6, 31.4, 41.3, 49.2, 55.9, 61.5, 66.4, 70.7, 74.5, 77.9, 80.9, 83.6, 86.1, 88.4, 90.5, 92.4, 94.1, 95.7, 97.2, 98.6, 99.9, 101.1, 102.2],
  J: [131, 0, 34.1, 56.5, 72.3, 83.9, 92.6, 99.2, 104.4, 108.6, 111.9, 114.5, 116.8, 118.6, 120.1, 121.5, 122.6, 123.5, 124.4, 125.1, 125.7, 126.3, 126.8, 127.2, 127.6],
};
