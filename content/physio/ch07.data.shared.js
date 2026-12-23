// Data for PHYSIO 7.1 to 7.4. Aggregates only; nothing about single people.

/** Layton & Layton 2019, PLoS Comput Biol 15:e1006108 (CC BY 4.0), Figure 2: a calibrated computer model, not a measurement.
 *  Flow of each quantity INTO each part of the tubule, per kidney. mmol/min; water in mL/min.
 *  Read from the pixels of the published figure for this lesson (insets for the small bars). One pixel is 0.03 (Na, Cl), 0.0009 (K), 0.006 (HCO3), 0.0012 (urea), 0.24 (water);
 *  in the insets 0.003 (Na), 0.002 (Cl), 0.0003 (HCO3), 0.08 (water). Urine water, Na, K, Cl and urea are from the paper's Table 3 (0.62 mL/min per kidney; 73, 72, 69, 280 mM); for urea the figure gives 0.185 instead of 0.174 mmol/min. Urine HCO3 is read from the figure.
 *  Human anatomy and filtration, but mostly rat values for the pumps and channels. Filtration is 100 nL/min × 1 million nephrons per kidney. */
export const PARTS = ['proximal tubule', 'descending limb', 'thick ascending limb', 'distal convoluted tubule', 'connecting tubule', 'collecting duct'];
export const STOPS = ['filtrate', 'end of proximal tubule', 'end of descending limb', 'end of thick ascending limb', 'end of distal tubule', 'end of connecting tubule', 'urine'];
export const FLOWS = {
  water: { name: 'water', unit: 'mL/min', plasma: null, q: [102.0, 23.5, 16.3, 13.7, 11.6, 3.70, 0.62] },
  Na: { name: 'sodium', unit: 'mmol/min', plasma: 140, q: [14.27, 4.04, 4.43, 0.468, 0.167, 0.077, 0.0453] },
  Cl: { name: 'chloride', unit: 'mmol/min', plasma: 112, q: [11.41, 3.70, 4.18, 0.379, 0.131, 0.109, 0.0428] },
  HCO3: { name: 'bicarbonate', unit: 'mmol/min', plasma: 28, q: [2.895, 0.452, 0.356, 0.0565, 0.0495, 0.0097, 0.0018] },
  K: { name: 'potassium', unit: 'mmol/min', plasma: 4, q: [0.410, 0.135, 0.131, 0.0287, 0.0565, 0.105, 0.0446] },
  urea: { name: 'urea', unit: 'mmol/min', plasma: 5, q: [0.511, 0.281, 0.566, 0.520, 0.493, 0.467, 0.1736] },
};
/** Table 3 of the same paper: urine flow (mL/min per kidney). SGLT2: 90% of the sodium-glucose carrier off and 3% less filtration; the extra water is held by glucose left in the tube.
 *  NKCC2: 80% of the salt carrier of the thick ascending limb off, with a weaker salt gradient assumed in the medulla. */
export const LAYTON_URINE = { baseline: 0.62, SGLT2: 1.5, NKCC2: 1.7 };

/** Denic et al. 2017, N Engl J Med 376:2349 (facts from Tables 1 and 2; no open licence, so only these means are quoted). 1388 healthy kidney donors, USA.
 *  Nephrons per kidney; single-nephron filtration rate (nL/min); total filtration rate (mL/min, not divided by body surface); mean ± standard deviation. */
export const DONORS = { n: 1388, N: 860000, sdN: 370000, snGFR: 80, sdSn: 40, GFR: 115, sdGFR: 24 };
export const DONOR_AGES = [
  { age: '18–29', n: 190, N: 970000, sd: 430000, sn: 79, GFR: 127 }, { age: '30–39', n: 339, N: 930000, sd: 350000, sn: 77, GFR: 124 }, { age: '40–49', n: 417, N: 850000, sd: 360000, sn: 81, GFR: 114 }, { age: '50–59', n: 300, N: 810000, sd: 360000, sn: 80, GFR: 106 },
  { age: '60–64', n: 73, N: 750000, sd: 310000, sn: 79, GFR: 101 }, { age: '65–69', n: 56, N: 720000, sd: 260000, sn: 76, GFR: 95 }, { age: '70–75', n: 13, N: 480000, sd: 170000, sn: 110, GFR: 96 },
];

/** Rats. Group values as tabulated by Richfield, Cortez & Navar 2020, Physiol Rep 8:e14577 (CC BY), Tables 1 and 2, from micropuncture studies.
 *  P: mean glomerular capillary pressure (mmHg); PB: Bowman's space (mmHg); QA: plasma flow into the glomerulus (nL/min); S: filtration rate of one nephron (nL/min); CA: arterial protein (g/dL). */
export const RATS = [
  { name: 'control', of: 'Zatz 1986', P: 52, PB: 13, QA: 154, S: 45.9, CA: 5.6 }, { name: 'diabetes', of: 'Zatz 1986', P: 63, PB: 11, QA: 268, S: 81.6, CA: 5.9, ill: true },
  { name: 'control', of: 'Kasiske 1988', P: 51, PB: 13, QA: 112, S: 35.5, CA: 5.2 }, { name: '5/6 of kidney tissue removed', of: 'Kasiske 1988', P: 57, PB: 12, QA: 309, S: 97.0, CA: 5.3, ill: true },
  { name: 'control', of: 'Franco 2011', P: 49, PB: 11, QA: 122, S: 36.2, CA: 5.12 }, { name: 'high blood pressure', of: 'Franco 2011', P: 55, PB: 13, QA: 76, S: 23.1, CA: 5.49, ill: true },
];
/** Deen et al. 1973 (abstract): 0.08 nL/(s·mmHg) per glomerulus; Brenner et al. 1971 (abstract): 0.044 nL/(s·cmH2O). In nL/(min·mmHg). */
export const KF_DEEN = 0.08 * 60, KF_BRENNER = 0.044 * 60 * 1.35951;

/** Selistre et al. 2023, Clin Kidney J 16:1298 (CC BY-NC 4.0; a few facts quoted). 855 people in Lyon, inulin clearance during water diuresis.
 *  Median of (inulin clearance − other clearance), mL/min/1.73 m², with its 95% interval; P30 = share of values within 30% of inulin. */
export const URINE_TESTS = [
  { group: 'all 855', n: 855, creat: [-14, -14, -13], urea: [26, 25, 27], mean: [5.5, 4.5, 6], p30: [66.0, 20.1, 97.0] },
  { group: 'GFR 90 or more', n: 227, creat: [-17, -18, -14], urea: [43, 41, 45], mean: [13.5, 12.5, 14.5], p30: [88.1, 6.7, 98.2] },
  { group: 'GFR 60 to 89', n: 316, creat: [-14, -15, -13], urea: [28, 27, 29], mean: [7, 6, 7.5], p30: [74.4, 14.9, 97.8] },
];

/** Pottel et al. 2017, Clin Kidney J 10:545 (CC BY-NC 4.0), Table 1. 633 healthy people examined as possible kidney donors in Lyon, Liège and Leuven;
 *  inulin (514), iohexol (77), 51Cr-EDTA (42). Mean and standard deviation, mL/min/1.73 m². Two men over 70 have no standard deviation. */
export const AGES = [
  { age: 25, men: [20, 105.1, 9.7], women: [24, 109.1, 14.1] }, { age: 35, men: [53, 109.2, 13.3], women: [74, 106.0, 16.5] }, { age: 45, men: [76, 103.7, 16.7], women: [126, 103.7, 16.5] },
  { age: 55, men: [50, 96.9, 12.2], women: [111, 89.5, 13.9] }, { age: 65, men: [32, 89.8, 15.0], women: [58, 79.8, 12.0] }, { age: 75, men: [2, 90.6, null], women: [7, 67.5, 13.9] },
];
/** Shemesh et al. 1985 (abstract): 171 patients with various glomerular diseases; clearance divided by inulin clearance. The creatinine value is an average: it is larger where GFR is lower. */
export const AGAINST_INULIN = [{ name: 'DTPA', radius: 4, ratio: 1.02, sd: 0.14 }, { name: 'a dextran', radius: 19, ratio: 0.98, sd: 0.13 }, { name: 'creatinine', radius: null, ratio: 1.64, sd: 0.05 }];
