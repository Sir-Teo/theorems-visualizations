// Data for EPI 7.3, 7.4 and 7.8 (views in ch07b.viz.js). Small tables of counts and published numbers only; no records of single people.
// Every 2x2 table is [a, b, c, d]: exposed with the outcome, exposed without, unexposed with, unexposed without.

/** Whickham, England: 1,314 women by smoking at the first survey, dead (a, c) or alive (b, d) 20 years later. Counts by age published by
 *  Appleton, French & Vanderpump (1996), taken from the dataset `smoking` of the R package SMPracticals 1.4-3.2 (GPL >= 2). */
export const WHICKHAM = { names: ['18–24', '25–34', '35–44', '45–54', '55–64', '65–74', '75+'], edges: [25, 35, 45, 55, 65, 75], T: [[2, 53, 1, 61], [3, 121, 5, 152], [14, 95, 7, 114], [27, 103, 12, 66], [51, 64, 40, 81], [29, 7, 101, 28], [13, 0, 64, 0]] };

/** Ille-et-Vilaine, France: 200 men with cancer of the oesophagus and 775 controls, by alcohol (80 g a day or more, or less) and age. Counted from the
 *  corrected dataset `esoph` of R (GPL-2 or later; files before R 4.0.4 are wrong); equal to Table 4.3 of Breslow & Day (1980).
 *  The study was published by Tuyns, Pequignot & Jensen (1977). */
export const ESOPH = { names: ['25–34', '35–44', '45–54', '55–64', '65–74', '75+'], edges: [35, 45, 55, 65, 75], T: [[1, 9, 0, 106], [4, 26, 5, 164], [25, 29, 21, 138], [42, 27, 34, 139], [19, 18, 36, 88], [5, 0, 8, 31]] };

/** Baystate Medical Center, Springfield (Massachusetts), 1986: 189 births, by smoking in pregnancy and weight under 2.5 kg, within the three groups the
 *  hospital recorded as race. Counted from the dataset `birthwt` of the R package MASS (GPL-2 or GPL-3),
 *  which names Hosmer & Lemeshow (1989), Applied Logistic Regression, as its source. */
export const BIRTH = { names: ['White', 'Black', 'other'], T: [[19, 33, 4, 40], [6, 4, 5, 11], [5, 7, 20, 35]] };

/** 79 cancers of the womb lining: new blood vessels seen (13) or not (66), and high grade (a, c) or low (b, d). Counted from the dataset `endometrial` of the
 *  R package detectseparation 0.5.0 (GPL-3), first analysed by Heinze & Schemper (2002). */
export const TUMOUR = [13, 0, 17, 49];

/** Original and repeated studies: correlation r in each, and the standard errors of their Fisher z values. From the dataset `RProjects` of the R package
 *  ReplicationSuccess 1.3.3, which states that both sets are CC0 1.0. psychology: the 73 pairs of the Reproducibility Project (2015) for which a
 *  standard error can be computed; social: 21 experiments from Nature and Science (2018). */
export const PAIRS = {
 psychology: [
  [0.5946, 0.1483, 0.2887, 0.1925],
  [0.6111, 0.2296, 0.2132, 0.2132],
  [0.425, -0.2152, 0.2085, 0.1826],
  [0.2287, -0.0061, 0.0727, 0.0612],
  [0.4613, 0.1348, 0.1826, 0.1474],
  [0.595, 0.3958, 0.2132, 0.1826],
  [0.7151, 0.1314, 0.101, 0.2774],
  [0.5614, -0.1106, 0.1667, 0.1826],
  [0.6986, 0.7807, 0.1925, 0.189],
  [0.6721, 0.4664, 0.2236, 0.189],
  [0.1951, 0.2469, 0.1037, 0.0645],
  [0.5605, 0.4019, 0.1826, 0.2357],
  [0.2241, 0.0194, 0.1037, 0.0976],
  [0.3637, 0.2843, 0.0814, 0.1459],
  [0.161, 0.1441, 0.1037, 0.1048],
  [0.3781, 0.3796, 0.1826, 0.1204],
  [0.3418, 0.1033, 0.1826, 0.106],
  [0.7378, 0.7039, 0.4082, 0.2774],
  [0.6234, 0.4807, 0.169, 0.1667],
  [0.5168, 0.316, 0.1622, 0.1622],
  [0.7139, 0.6816, 0.2294, 0.2294],
  [0.5512, 0.3498, 0.3162, 0.25],
  [0.3522, 0.1502, 0.1231, 0.0756],
  [0.2255, -0.0523, 0.1048, 0.0724],
  [0.3783, -0.0305, 0.1741, 0.1085],
  [0.2057, 0.094, 0.0877, 0.0953],
  [0.3771, 0.0767, 0.1826, 0.1179],
  [0.3791, -0.0421, 0.101, 0.1644],
  [0.1673, 0.0368, 0.0743, 0.0601],
  [0.2197, -0.0047, 0.0967, 0.0676],
  [0.274, 0.0738, 0.1222, 0.0833],
  [0.4319, 0.0117, 0.1581, 0.0877],
  [0.1858, 0.003, 0.0933, 0.0673],
  [0.2221, 0.0734, 0.0518, 0.0758],
  [0.2076, 0.0445, 0.0625, 0.0638],
  [0.2683, -0.1016, 0.106, 0.0857],
  [0.3, 0.27, 0.1581, 0.1581],
  [0.3956, 0.013, 0.1414, 0.1474],
  [0.1398, 0.0294, 0.2, 0.2],
  [0.3175, -0.1351, 0.1104, 0.1222],
  [0.3443, 0.2897, 0.2, 0.1313],
  [0.3783, -0.0369, 0.1179, 0.0259],
  [0.3817, -0.2229, 0.1741, 0.1508],
  [0.2223, 0.1049, 0.1098, 0.0803],
  [0.5544, 0.0912, 0.0601, 0.0842],
  [0.3334, 0.2258, 0.1361, 0.0933],
  [0.7011, 0.7504, 0.3536, 0.3536],
  [0.6812, 0.7635, 0.0902, 0.0758],
  [0.5707, 0.6527, 0.1857, 0.1857],
  [0.5018, -0.4502, 0.1826, 0.378],
  [0.2877, 0.3227, 0.0765, 0.0851],
  [0.2137, -0.0489, 0.0953, 0.0798],
  [0.38, 0.25, 0.189, 0.1581],
  [0.7219, 0.9229, 0.4082, 0.2582],
  [0.3843, -0.0343, 0.1741, 0.1222],
  [0.6853, 0.5273, 0.1925, 0.2041],
  [0.3718, 0.0177, 0.2, 0.126],
  [0.4457, 0.4234, 0.2132, 0.1667],
  [0.21, 0.5002, 0.0937, 0.0655],
  [0.0046, 0.1059, 0.0422, 0.0169],
  [0.4981, 0.1024, 0.1925, 0.1348],
  [0.7687, 0.653, 0.1155, 0.169],
  [0.65, 0.4971, 0.2774, 0.3162],
  [0.1887, -0.0302, 0.072, 0.0623],
  [0.1887, 0.0183, 0.072, 0.0565],
  [0.7225, 0.2075, 0.2887, 0.2425],
  [0.4, 0.0028, 0.1581, 0.0902],
  [0.8596, 0.1201, 0.4082, 0.4082],
  [0.43, 0.11, 0.1222, 0.2774],
  [0.31, -0.034, 0.1414, 0.1204],
  [0.3748, 0.4113, 0.1644, 0.1043],
  [0.4834, 0.1778, 0.1525, 0.1525],
  [0.5953, 0.2541, 0.25, 0.2236]],
 social: [
  [0.2697, 0.0627, 0.14, 0.041],
  [0.9614, 0.8289, 0.2887, 0.3015],
  [0.2779, 0.1464, 0.1204, 0.0645],
  [0.5247, 0.3605, 0.1443, 0.127],
  [0.6736, 0.4365, 0.2887, 0.106],
  [0.2891, -0.0355, 0.1361, 0.0435],
  [0.223, 0.1823, 0.0756, 0.0498],
  [0.8158, 0.8321, 0.1644, 0.2294],
  [0.6314, 0.3438, 0.1291, 0.1601],
  [0.6023, 0.3841, 0.1644, 0.1474],
  [0.2691, -0.0273, 0.1098, 0.0375],
  [0.4505, 0.5862, 0.2182, 0.1043],
  [0.3881, -0.0463, 0.1644, 0.0594],
  [0.4531, 0.3547, 0.1857, 0.1078],
  [0.2006, 0.116, 0.0712, 0.0458],
  [0.3765, 0.1497, 0.1741, 0.0574],
  [0.7932, -0.0982, 0.2425, 0.1147],
  [0.141, 0.0258, 0.0542, 0.0217],
  [0.2674, -0.015, 0.1374, 0.0403],
  [0.3676, 0.0496, 0.1231, 0.0658],
  [0.6742, 0.5936, 0.1925, 0.1667]],
};

/** Preclinical cancer biology: how many repeated positive results with numbers met each criterion, [met, all], by effects and by papers.
 *  Errington et al. (2021), eLife 10:e71601, Table 1 (CC BY 4.0). Order as CRITERIA in the model file. */
export const CANCER = { effects: [[80, 101], [42, 97], [17, 97], [42, 97], [56, 97], [60, 97], [3, 97]], papers: [[17, 19], [8, 19], [5, 19], [5, 19], [6, 19], [15, 19], [1, 19]] };
