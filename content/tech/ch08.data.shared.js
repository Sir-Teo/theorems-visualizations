// Single published figures used by TECH 8.1–8.4, each cited; no table is reproduced whole.
// Allen 2017 = NYUAD Working Paper 0004, pp. 5–6. Maw 2022 = Maw, Solar, Kane & Lyons, Econ. Hist. Rev. 75, tables 1 and 3, pp. 43–55.

/** Allen's 'fine' calico: 3.66 pieces a week in five days, each with 3.598 lb of warp (20 hanks/lb) and 3.68 lb of weft (18 hanks/lb), at 65 picks a minute averaged over the day. */
export const CALICO = { pieces: 3.66, days: 5, warp: [3.598, 20], weft: [3.68, 18], yards: 28, picks: 65, hours: 47.5 };

/** Modern estimates of Maw and colleagues: spindles, workers (a child helper counted as part of a worker), hanks per spindle per day, yarn count. */
export const RATES = {
  wheel: { name: 'hand wheel, 1760s', spindles: 1, workers: 1, hanks: 8, count: 16 },
  jenny: { name: 'jenny, 1770s', spindles: 16, workers: 1, hanks: 1.6, count: 16 },
  jenny90: { name: 'jenny, 1790s', spindles: 93, workers: 1.5, hanks: 1.2, count: 16 },
  frame: { name: 'water frame, 1770s', spindles: 48, workers: 1.5, hanks: 1.6, count: 24 },
  mule: { name: 'hand mule, 1770s', spindles: 48, workers: 1.5, hanks: 1.25, count: 40 },
  mule90: { name: 'hand mule, 1790s', spindles: 169, workers: 1.5, hanks: 1.25, count: 40 },
  power: { name: 'power-assisted mule, 1830s', spindles: 298, workers: 1.08, hanks: 3, count: 40 },
};

/** Catling's hours for a pound of 80s, as reported by Maw and colleagues (pp. 44–45, note 47). */
export const EIGHTIES = [['hand', 500], ['mule', 24], ['power', 1.1]];

/** Spindles in use in thousands: [year, who counted, jenny, mule, water frame and throstle]. */
export const COUNTS = [[1787, 'Colquhoun', 1605, 50, 286], [1789, 'Colquhoun', 1400, 700, 310], [1811, 'Crompton', 156, 4200, 311], [1845, 'du Fay', 0, 13000, 4500]];

/** Allen's data for the jenny as listed by Gragnolati, Moschella & Pugliese 2011, table 1: wage a day and price, in the country's own money. */
export const JENNY = { England: { wage: 6.25, price: 840 }, France: { wage: 9, price: 2800 }, days: 250, years: 10, upkeep: 0.1 };
