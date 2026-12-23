// Published numbers used in PHIL 7.1 and 7.11, typed one by one from the cited papers (group results only; no table or figure is copied, and none of these papers has an open licence).
/** First answers: how many would switch, by the host's rule as told to them (Mueser & Granberg 1999, working paper, Table 1: 19%, 11%, 18%). The counts are the only whole numbers that fit the printed percentages. */
export const FIRST_ANSWERS = [{ name: 'always a goat', x: 10, n: 54 }, { name: 'rule not told', x: 6, n: 53 }, { name: 'opens at random', x: 10, n: 56 }];
/** Share of switches in % in the first and last part of training; `a`, `b` are the published 95% intervals.
 *  Herbranson & Schroeder 2010 (pigeons by day, students by blocks of 50 trials); Stagner, Rayburn-Reeves & Zentall 2013 (no intervals printed in the text). */
export const TRAINING = {
  switch: [
    { name: 'pigeons, 2010', n: 6, from: 36.33, to: 96.33, a: [25.12, 47.55], b: [93.97, 98.7], span: 'day 1 to day 30' },
    { name: 'pigeons, 2013, 1 peck', n: 6, from: 44.4, to: 79, span: 'session 1 to session 70 (62.0% at session 30)' },
    { name: 'pigeons, 2013, 20 pecks', n: 6, from: 38.5, to: 81.2, span: 'session 1 to session 70 (74.6% at session 30)' },
    { name: 'students, 2010', n: 6, from: 56.67, to: 65.67, a: [34.51, 78.83], b: [45.04, 86.29], span: 'trials 1–50 to trials 151–200' },
  ],
  stay: [
    { name: 'pigeons, 2010', n: 6, from: 30.17, to: 4.33, a: [17.6, 42.73], b: [-0.2, 8.87], span: 'day 1 to day 15' },
    { name: 'students, 2010', n: 6, from: 30, to: 27.67, a: [13.21, 46.79], b: [11.12, 44.22], span: 'trials 1–50 to trials 151–200' },
  ],
  even: [{ name: 'pigeons, 2010', n: 6, from: 33, to: 24, a: [19.68, 46.32], b: [-16.01, 64.01], span: 'day 1 to day 30' }],
};
/** Three cards in a hat: % of answers (Fox & Levav 2004, Study 2C, Table 5). */
export const CARD_ANSWERS = { answers: ['1/3', '1/2', '2/3', 'other'], hidden: { n: 39, share: [13, 59, 2.6, 26] }, faces: { n: 37, share: [35, 24, 27, 14] } };
