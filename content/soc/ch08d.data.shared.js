// Data for SOC 8.9 and 8.10.
/** Downtown Seoul, “Average” bars of the chart “Change of average vehicle speeds” in a talk by Prof. Noh (Yonsei University), slide 33, km/h.
 *  Read by eye from the picture, so about ±0.5 km/h. The slide does not say how the speeds were measured. */
export const SEOUL = { from: 1998, speed: [17.8, 21.3, 16.9, 16.7, 16.4, 15.6, 13.7, 14.1, 14.5, 16.8, 16.8], error: 0.5 };
/** Stockholm, charged hours. M. Börjesson & I. Kristoffersson, The Swedish Congestion Charges: Ten Years On, CTS Working Paper 2017:2, Table 3.
 *  Vehicles per hour across the cordon, adjusted by the authors to the outside conditions of 2005; mean real charge in EUR (prices of 2006). */
export const STOCKHOLM = {
  years: [2005, 2006, 2007, 2008, 2009, 2010, 2011], trip: 1.95,
  charge: [0, 1.28, 1.055, 1.035, 1.056, 1.03, 0.992],
  all: [37291, 29306, 29495, 29583, 29137, 29207, 28975],
  paying: [30031, 21101, 21770, 21602, 20818, 21080, 21082],
  private: [25175, 13279, 12863, 12445, 11055, 11572, 11767],
};
