// Published numbers for EPI 8.6 and 8.7. Counts and summary figures only, each with its source.
/** ACT, a cluster-randomised trial (Althabe et al., Lancet 2015, Table 5 and Results): deaths within 28 days and livebirths, programme then control. */
export const ACT = { deaths: [1300, 1211], births: [47394, 50743], clusters: [51, 50], icc: 0.001, iccRange: [0.0005, 0.0015], published: [1.12, 1.02, 1.22] };
/** Worked example of the Cochrane Handbook, section 23.1.4: 295 + 330 people in 10 + 11 clusters. */
export const HANDBOOK = { people: [295, 330], clusters: [10, 11], icc: 0.02, design: 1.576 };
/** Correlations inside clusters of 1,039 variables from 31 primary-care studies (Adams et al. 2004, abstract): quartiles and range. */
export const ADAMS = { q1: 0, median: 0.01, q3: 0.032, max: 0.84 };
/** Correlation between the two periods in 21 crossover trials of potassium and diastolic blood pressure, 1981 to 1992.
    From the column `corr` of dat.curtin2002, R package metadat 1.6-0 (GPL >= 2), after Curtin, Altman and Elbourne 2002. Values of exactly 0.5 may have been filled in. */
export const PERIOD_CORR = [0.49, 0.54, 0.41, 0.83, 0.5, 0.5, 0.65, 0.5, 0.61, 0.44, 0.36, 0.61, 0.48, 0.5, 0.5, 0.53, 0.5, 0.88, 0.5, 0.29, 0.81];
/** WHO ACTION-I (NEJM 2020): newborn deaths among liveborn infants, dexamethasone then placebo; women planned, followed up at the second look, and randomised. */
export const ACTION = { deaths: [278, 331], infants: [1417, 1406], published: [0.84, 0.72, 0.97], planned: 6018, look: 2304, randomised: 2852, looks: 3 };
/** 91 trials stopped early for benefit against 424 like them that ran on (Bassler et al., JAMA 2010, abstract): ratio of relative risks. */
export const STOPPED = { ratio: [0.71, 0.65, 0.77], trials: 91, others: 424, questions: 63, notShown: 39 };
/** Repeated tests of normal data at |z| > 1.96: false alarms after so many looks (Armitage, McPherson and Rowe 1969, as reprinted in BMC Med. Res. Methodol. 2003;3:15, Table 2). */
export const ARMITAGE = [[10, 0.194], [20, 0.248], [50, 0.32], [100, 0.374]];
