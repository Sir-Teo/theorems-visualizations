// Data for PHYSIO 7.5–7.8. Every block names its source, its licence and what was done to it here.
// Nothing in these numbers identifies a person: the only individual-level file used (the Congolese
// iohexol dataset, CC0) was reduced here to medians and quartiles by age decade before being shipped.

/* ── 7.5 ─────────────────────────────────────────────────────────────────── */

// NHANES August 2021–August 2023, Standard Biochemistry Profile (BIOPRO_L) and Demographics (DEMO_L),
// US NCHS public-use files, a work of the US government with no copyright. Aggregated here from the
// raw .xpt files: adults ≥ 20 y with a serum creatinine, n = 5443, grouped by age band and sex;
// eGFR is the CKD-EPI 2021 creatinine equation applied to each person, then the median taken.
// Survey weights were NOT applied, so these are sample medians, not US population values.
// The last band is everyone aged 70 and over (`null` = no upper limit); NHANES records every age
// from 80 up as 80, so no mean age can be given for it. The view draws it near 75.
export const NHANES = {
  note: 'unweighted sample medians, n = 5443',
  rows: [ // [age from, age to, 'M' | 'F', n, creatinine median / Q1 / Q3 (mg/dL), eGFR median / Q1 / Q3]
    [20, 30, 'M', 248, 0.94, 0.85, 1.03, 115.4, 103.2, 124.7], [20, 30, 'F', 316, 0.70, 0.62, 0.78, 121.2, 108.4, 127.5],
    [30, 40, 'M', 343, 0.96, 0.86, 1.03, 107.7, 97.0, 115.9], [30, 40, 'F', 463, 0.72, 0.64, 0.81, 112.2, 97.9, 118.9],
    [40, 50, 'M', 322, 0.96, 0.86, 1.07, 100.9, 87.8, 109.0], [40, 50, 'F', 409, 0.72, 0.65, 0.80, 105.2, 93.5, 111.6],
    [50, 60, 'M', 378, 0.95, 0.85, 1.08, 94.8, 80.9, 103.1], [50, 60, 'F', 470, 0.74, 0.66, 0.85, 95.4, 80.6, 103.8],
    [60, 70, 'M', 598, 0.96, 0.85, 1.09, 87.5, 75.1, 97.4], [60, 70, 'F', 733, 0.77, 0.68, 0.89, 85.6, 71.9, 96.5],
    [70, null, 'M', 568, 1.06, 0.91, 1.27, 74.1, 58.7, 87.5], [70, null, 'F', 595, 0.82, 0.71, 0.98, 74.4, 60.2, 87.4],
  ],
};

// Measured GFR in 98 healthy Congolese adults (Bukabau et al. 2018, PLoS One 13:e0193384), iohexol
// plasma clearance. Dataset: Zenodo record 4950330, licence CC0 1.0. Reduced here to age decades:
// [decade, n, mGFR median/Q1/Q3, eGFR(2021 creatinine) median, eGFR(2021 creatinine–cystatin C) median].
// The eGFR columns in the file itself are the older CKD-EPI equation without its ethnic factor; the
// values here were recomputed from each person's creatinine, cystatin C, age and sex with the 2021
// equations, then summarised. Overall, with the 2021 creatinine equation: median mGFR − eGFR
// = −6.7 mL/min/1.73 m² (so eGFR runs high here), interquartile range −14.8 to +2.4, P30 = 80.6%;
// with creatinine–cystatin C, median −7.6 and P30 = 86.7%. Computed here, not published figures.
export const CONGO = {
  n: 98, mean: 90.0, sd: 18.4, biasCr: -6.7, p30Cr: 80.6, biasCrCys: -7.6, p30CrCys: 86.7,
  rows: [[20, 19, 102.9, 91.1, 117.6, 120.6, 114.7], [30, 19, 99.5, 86.3, 108.1, 110.2, 102.6], [40, 19, 89.0, 78.6, 98.6, 99.7, 97.8],
    [50, 19, 81.4, 74.6, 94.6, 83.0, 88.4], [60, 13, 73.2, 62.1, 92.9, 89.5, 84.2], [70, 8, 83.2, 63.9, 89.9, 74.3, 69.9]],
};

// Measured GFR by age decade in 633 healthy potential kidney donors (inulin 514, iohexol 77,
// 51Cr-EDTA 42): Pottel et al. 2017, Clin Kidney J 10:545–551, Table 1, licence CC BY-NC 4.0.
// Only the rows quoted in our source notes are here; mean (SD) in mL/min/1.73 m². The 50–60, 60–70
// and >70 rows for women rest on few subjects (the >70 row on 7).
export const POTTEL = { M: [[20, 105.1, 9.7], [30, 109.2, 13.3], [40, 103.7, 16.7], [50, 96.9, 12.2], [60, 89.8, 15.0]], F: [[20, 109.1, 14.1], [50, 89.5, 13.9], [60, 79.8, 12.0], [70, 67.5, 13.9]] };

// Accuracy of the 2021 equations in their own validation set (12 studies, 4050 participants, 14.3%
// Black): Inker et al. 2021, NEJM 385:1737–1749, Table 3. No open licence; values quoted as facts.
// bias = median (measured GFR − eGFR) in mL/min/1.73 m²; P30 = per cent of estimates within ±30%.
export const INKER = [
  { eq: '2021 creatinine', biasBlack: 3.6, biasOther: -3.9, p30Black: 87.2, p30Other: 86.5, agreeBlack: 61.8, agreeOther: 66.7 },
  { eq: '2021 creatinine–cystatin C', biasBlack: 0.1, biasOther: -2.9, p30Black: 90.5, p30Other: 90.8 },
];

// Creatinine clearance against simultaneously measured iothalamate GFR, same timed collection:
// Zhang et al. 2020, BMC Nephrol 21:108, Tables 1 and 2, CC BY. Ratio CrCl/iGFR by measured-GFR band.
// bands: [GFR from, to (exclusive), n, median ratio, lower quartile, upper quartile]; the lowest and
// highest bands are open-ended in the source. `lower` is the donors' lower quartile of measured GFR.
export const SECRETION = {
  cohorts: [
    { label: 'Kidney disease', n: 1693, all: 1.25, bands: [[0, 30, 579, 1.43, 1.26, 1.68], [30, 45, 355, 1.28, 1.14, 1.43], [45, 60, 275, 1.21, 1.09, 1.32], [60, 75, 168, 1.18, 1.06, 1.32], [75, 999, 316, 1.08, 0.97, 1.21]] },
    { label: 'Transplant recipients', n: 1461, all: 1.25, bands: [[0, 30, 250, 1.51, 1.35, 1.77], [30, 45, 410, 1.31, 1.19, 1.46], [45, 60, 430, 1.17, 1.06, 1.33], [60, 75, 239, 1.14, 1.02, 1.29], [75, 999, 132, 1.04, 0.91, 1.19]] },
    { label: 'Potential donors', n: 464, all: 1.05, lower: 85, bands: [[0, 90, 166, 1.09, 1.00, 1.19], [90, 110, 175, 1.06, 0.97, 1.13], [110, 999, 123, 0.98, 0.89, 1.07]] },
  ],
  // Shemesh et al. 1985, Kidney Int 28:830–838 (abstract only): fractional clearance against inulin
  // in 171 patients with glomerular disease. Creatinine is secreted; two inert markers are not.
  markers: [['creatinine', 1.64, 0.05], ['⁹⁹mTc-DTPA, 4 Å', 1.02, 0.14], ['dextran, 19 Å', 0.98, 0.13]],
};

/* ── 7.6 ─────────────────────────────────────────────────────────────────── */

// PAH extraction ratios measured in people and in rats: Scholtes et al. 2020, Kidney Int Rep
// 5:2052–2054, Table 1, CC BY. Urine glucose destroys PAH in the sample (a Schiff base with the
// para-amino group); acidifying the urine with HCl reverses it, so the low ratios are an assay
// artefact, not physiology. The nominal 0.92 is stated in the same letter, citing Reubi 1953.
export const EXTRACTION = {
  nominal: 0.92,
  rows: [ // [what, n, extraction mean, SD, extraction after HCl, SD]
    ['people, hyperglycaemic clamp', 44, 0.65, 0.12, 0.86, 0.09],
    ['people, after dapagliflozin', 24, 0.71, 0.15, 0.88, 0.12],
  ],
  // effective renal plasma flow, mL/min, in the same two groups before and after HCl (same table)
  erpf: [{ before: [371, 111], after: [488, 116] }, { before: [389, 129], after: [477, 121] }],
};
// Healthy adolescents (n = 16): Seegmiller et al. 2020, Kidney Med 2:670–672, Table 1,
// CC BY-NC-ND 4.0, the two means and SDs quoted as facts. GFR by iohexol, effective renal plasma flow
// by PAH. The letter publishes no filtration fraction; where the page shows one, it is computed there
// as the ratio of these two means.
export const SEEGMILLER = { GFR: [139, 20], ERPF: [615, 62] };

/* ── 7.7 ─────────────────────────────────────────────────────────────────── */

// Human renal haemodynamics before and after treatment. Every glomerular pressure and every
// arteriolar resistance in this block is Gomez-estimated, not measured: there are no direct human
// glomerular pressures. GFR and RPF in mL/min (indexed where the source indexes them), FF as a
// fraction, resistances in dyn·s/cm⁵.
export const TRIALS = [
  // Ott et al. 2021, Cardiovasc Diabetol 20:178, Table 2, CC BY. Randomised, type 2 diabetes.
  // n is the randomised arm analysed (Table 1). Plasma flow comes from 50 and 46 people, GFR, FF and
  // the resistances from 34 and 31. `change` holds the published mean change, its SD and p-value; it
  // is not always the difference of the rounded means. The text of the paper once calls the afferent change on insulin a
  // "reduction"; its table, abstract and discussion give the increase used here.
  { label: 'Empagliflozin + linagliptin', n: 51, what: 'type 2 diabetes', src: 'Ott 2021',
    GFR: [127, 120], RPF: [623, 615], FF: [0.216, 0.209], RA: [2547, 2358], RE: [2361, 2152],
    change: { RA: [-189, 685, 0.116], RE: [-208, 330, 0.001], GFR: [-6.3, 12, 0.003], RPF: [-7.6, 86, 0.536] } },
  { label: 'Metformin + insulin', n: 46, what: 'type 2 diabetes', src: 'Ott 2021',
    GFR: [127, 120], RPF: [653, 600], FF: [0.212, 0.215], RA: [2579, 2835], RE: [2316, 2349],
    change: { RA: [256, 485, 0.006], RE: [33, 298, 0.538], GFR: [-6.7, 10, 0.001], RPF: [-52, 94, 0.001] } },
  // Cherney et al. 2010, Diabetes Care 33:361–365 (CC BY-NC-ND 3.0), aliskiren 300 mg daily for 30
  // days, n = 10, type 1 diabetes, under euglycaemia, on a fixed sodium and protein diet.
  { label: 'Aliskiren', n: 10, what: 'type 1 diabetes', src: 'Cherney 2010',
    GFR: [105, 114], RPF: [558, 665], FF: [0.19, 0.18], RA: null, RE: null, change: {} },
  // Cherney et al. 2014, Circulation 129:587–597 (abstract only), empagliflozin in type 1 diabetes
  // with hyperfiltration: GFR 172 ± 23 → 139 ± 25 mL/min/1.73 m², with a fall in effective renal
  // plasma flow and a rise in renal vascular resistance, no absolute flow values in the abstract.
  { label: 'Empagliflozin', n: 27, what: 'type 1 diabetes with high filtration', src: 'Cherney 2014',
    GFR: [172, 139], RPF: null, FF: null, RA: null, RE: null, change: {} },
  // Healthy adolescents, one measurement only (see SEEGMILLER): a reference point in the same plane.
  { label: 'Healthy adolescents', n: 16, what: 'untreated', src: 'Seegmiller 2020',
    GFR: [139, null], RPF: [615, null], FF: null, RA: null, RE: null, change: {} },
];

/* ── 7.8 ─────────────────────────────────────────────────────────────────── */

// Glucose titration in 18 studies of people with chronic renal disease: Rieselbach et al. 1967,
// J Clin Invest 46:157–163, Table I, p. 158. JCI free archive; copyright ASCI, not a CC licence, so
// only the measured numbers are reproduced. Transcribed by hand from the PDF of the table.
// [patient, GFR mL/min, TmG mg/min, plasma creatinine mg/100 mL], both corrected to 1.73 m².
export const RIESELBACH = [['1', 58.1, 242.2, 1.7], ['2', 52.0, 221.7, 1.7], ['3', 43.8, 285.0, 1.1], ['4', 42.3, 158.8, 2.5], ['5', 22.7, 65.2, 3.0], ['6', 17.8, 108.0, 3.9],
  ['7', 17.2, 45.3, 4.3], ['8', 15.0, 62.2, 2.6], ['9', 16.6, 51.8, 3.9], ['9a', 13.9, 53.8, 5.2], ['10', 11.2, 35.6, 6.3], ['11', 10.4, 25.3, 8.8], ['12', 10.0, 30.5, 6.9],
  ['13', 9.42, 19.2, 12.0], ['14', 9.93, 34.2, 9.3], ['15', 6.08, 18.5, 12.8], ['16', 5.93, 15.4, 12.4], ['17', 4.33, 14.2, 12.6]];

// Farber, Berger & Earle 1951, J Clin Invest 30:125–129, Tables III and IV (JCI free archive, not a
// CC licence). The twelve diabetic patients have TmG before and after intravenous insulin.
// The four non-diabetic patients who also had insulin are left out: Table III and Table IV disagree
// for them (patient 13 is 521 mg/min in Table III and 330 in Table IV's control column).
export const FARBER = {
  diabetic: [[120, 415, 352], [143, 514, 496], [104, 402, 361], [112, 377, 314], [164, 619, 539], [138, 450, 427], // [GFR, TmG, TmG after insulin], men
    [120, 438, 394], [91, 271, 197], [117, 419, 401], [118, 461, 420], [140, 495, 445], [65, 226, 204]], // women
  normal: [[132, 521], [133, 306], [125, 372], [148, 470], [125, 354], [146, 402], [117, 414], [143, 422], [111, 322]], // Table III only; the first six are men
  // Normal means attributed in Table III to Smith's saturation-method series, corrected to 1.73 m².
  // Farber's reference for them is Smith, Lectures on the Kidney (1943); the J Mt Sinai Hosp Welch
  // Lecture paper of the same year, usually named as the primary source, could not be read.
  smith: { M: { GFR: [131, 21.5], Tm: [375, 79.7] }, F: { GFR: [117, 15.6], Tm: [303, 55.3] } },
};

// Threshold, transport maximum and splay with and without an SGLT2 inhibitor.
// A: DeFronzo et al. 2013, Diabetes Care 36:3169–3176, CC BY-NC-ND. Stepped hyperglycaemic clamp,
//    dapagliflozin for 7 days. Splay areas are that paper's own measure, in mg²/min².
// B: Polidori et al. 2013, J Clin Endocrinol Metab 98:E867–E871, CC BY-NC 3.0 US. Two separate
//    groups, not a paired before/after: untreated n = 14, canagliflozin-treated n = 12.
// C: Osaki et al. 2019, Diabetes Ther 10:1337–1340, CC BY-NC. Thresholds by an indirect clinical
//    method, not a clamp; the two groups differ in age (median 64 vs 36 y) and duration.
export const SGLT2 = {
  defronzo: [{ group: 'healthy', n: 12, Tm: [317, 150], thr: [171, 37], thrSD: [57, 40], splay: [13598, 8707] },
    { group: 'type 2 diabetes', n: 12, Tm: [420, 176], thr: [196, 21], thrSD: [63, 46], splay: [27328, 16950] }],
  polidori: [['untreated', 14, 216.2, 23.4], ['on canagliflozin', 12, 48.6, 19.8]],
  osaki: [['type 2 diabetes', 64, 201.8, 33.6, 121, 268], ['type 1 diabetes', 33, 171.0, 33.0, 76, 259]],
  urine: [60, 80], // grams a day of glucose in the urine on an SGLT2 inhibitor, all drugs in trials
  // Mouse knockouts, not people: Rieg et al. 2014, Am J Physiol Renal Physiol 306:F188–F193.
  mouse: { split: [97, 3], fgrWild: [64, 2], fgrNoSglt1: [17, 2] },
};
