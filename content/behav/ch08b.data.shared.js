// Published numbers used in BEHAV 8.3 and 8.4, typed from the cited tables and figures (not files copied from them).
/** Effective consent, about 2003, % of people (Johnson & Goldstein 2003, figure on p. 1338), and actual deceased donors in 2023 per million people
 *  (Newsletter Transplant 2024). `law` is the grouping of the 2003 paper, not the law of 2023. */
export const COUNTRIES = [
  ['Denmark', 'in', 4.25, 19.2], ['Germany', 'in', 12, 11.6], ['United Kingdom', 'in', 17.17, 22.3], ['Netherlands', 'in', 27.5, 17.3], ['Sweden', 'out', 85.9, 25.2], ['Belgium', 'out', 98, 32.7],
  ['Poland', 'out', 99.5, 13.8], ['Portugal', 'out', 99.64, 36.8], ['France', 'out', 99.91, 27.6], ['Hungary', 'out', 99.97, 12.8], ['Austria', 'out', 99.98, 20.9],
].map(([name, law, consent, donors]) => ({ name, law, consent, donors }));
/** Automatic enrolment and saving, % of income: estimate and standard error at the four firms that brought in automatic enrolment alone (Choi et al., draft of December 2024, Table 1). */
export const SAVING = [[2.2, 0.23], [1.84, 0.22], [1.48, 0.2], [0.62, 0.16]];
/** Participation in %: one firm, months 3–15; then the gap in points at other large employers (NBER Reporter 2024, no. 3). */
export const JOINED = { from: 3, to: 15, optIn: 37, auto: 86 }, GAPS = [[6, 50, 67], [36, 31, 34]];
/** Would you be a donor? % yes when out by default, with no default, and when in by default. */
export const ASKED = [{ name: 'experiment, 2003', in: 42, none: 79, out: 82 }, { name: 'repeated, 2023', in: 62.5, none: 69.7, out: 73.5, n: [488, 482, 476] }];
/** Donors per million people, opt-in against opt-out countries. */
export const STUDIES = {
  dead: [
    { name: 'Gimbel, 1999', in: 10.8, out: 16.9, sure: true, say: 'Gimbel and colleagues, as reported by Johnson and Goldstein: 10.8 against 16.9 for 1999, with many countries of Eastern Europe' },
    { name: 'Johnson, 1991–2001', in: 14.1, out: 16.4, sure: true, say: 'Johnson and Goldstein, a regression for 1991–2001: 14.1 against 16.4, a rise of 16% ($p<0.02$)' },
    { name: 'Shepherd, 2000–12', in: 9.98, out: 14.24, sure: true, say: 'Shepherd and colleagues, 48 countries over 13 years: 9.98 against 14.24, a difference of 0.45 to 8.08 (95% interval)' },
    { name: 'Arshad, 2016', in: 15.4, out: 20.3, sure: false, say: 'Arshad and colleagues, 35 OECD countries: 15.4 against 20.3, but not statistically significant' },
    { name: 'Dallacker, switches', sure: false, say: 'Dallacker and colleagues followed five countries that switched to opt-out (Argentina, Chile, Sweden, Uruguay, Wales): no rise on average. The abstract prints no number, so no dots are drawn' },
  ],
  living: [
    { name: 'Shepherd, 2000–12', in: 9.36, out: 5.49, sure: true, say: 'Shepherd and colleagues: living donors 9.36 against 5.49, fewer under opt-out' },
    { name: 'Arshad, 2016', in: 15.7, out: 4.8, sure: true, say: 'Arshad and colleagues: living donors 15.7 against 4.8, fewer under opt-out' },
  ],
};
/** Possible donors in %, by what the person had recorded and what the family said (BMJ Open 2022, Table 4). `overruled`: recorded yes, family against. */
export const CASES = { dutch: { yes: 19, overruled: 3, agree: 16, against: 43, unknown: 4, no: 15 }, wales: { yes: 49, overruled: 7, agree: 15, against: 10, unknown: 0, no: 19 } };

/** The first Save More Tomorrow plan (Thaler & Benartzi 2004, Tables 1 and 2): mean saving rate in % before, then after raises 1–4. */
export const FIRST = { joined: { n: 162, rate: [3.5, 6.5, 9.4, 11.6, 13.6] }, advice: { n: 79, rate: [4.4, 9.1, 8.9, 8.7, 8.8] }, declined: { n: 45, rate: [6.1, 6.3, 6.2, 6.1, 5.9] }, none: { n: 29, rate: [6.6, 6.5, 6.8, 6.6, 6.2] }, all: { n: 315, rate: [4.4, 7.1, 8.6, 9.8, 10.6] }, still: [162, 162, 159, 136, 130], employed: 229 };
/** Three uses of the plan (Tables 2, 3 and 4): people and mean saving rate before and after, by group. */
export const USES = {
  first: { groups: [['joined', 162, 3.5, 13.6], ['advice', 79, 4.4, 8.8], ['declined', 45, 6.1, 5.9], ['none', 29, 6.6, 6.2]], all: [4.4, 10.6] },
  ispat: { groups: [['joined', 615, 7.62, 9.38], ['newJoined', 165, 0, 2.28], ['declined', 3197, 8.62, 8.54], ['newDeclined', 1840, 0, 0.26]], all: [5.54, 5.83] },
  philips: { groups: [['joined', 180, 5.26, 6.83], ['newJoined', 36, 0, 5.03], ['declined', 339, 5.38, 5.72], ['newDeclined', 260, 0, 1.55]], all: [3.4, 4.61], other: [2.9, 3.29] },
};
