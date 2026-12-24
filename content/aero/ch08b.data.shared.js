// Data for AERO 8.4 to 8.6.
/** Apollo 11 (Saturn V AS-506), masses in kg. Source: NASA Marshall Space Flight Center, Saturn V Launch Vehicle Flight Evaluation Report AS-506, Apollo 11 Mission, MPR-SAT-FE-69-9 (1969), tables 20-1 to 20-7; a work of the US government, public domain in the USA.
 *  c: mean effective exhaust speeds in m/s (first stage: our mean over the burn, from the report's figure 5-3). S2.steps: [propellant burned, mass that falls off then]; the split of the propellant between the steps is our estimate from the burn times. */
export const APOLLO = {
  c: [2877, 4165, 4204],
  S1: [2899008, 827292],
  S2: { ignition: 658363, start: 657459, steps: [[31190, 3982], [6690, 4042], [397667, 0]], end: 213888 },
  S3: { ignition: 166571, burns: [[166396, 135182], [133883, 63189]] },
  payload: 45693,
};
/** The flown split as computed from these masses, and rounded structure shares, structure/(structure + propellant), from the same tables. */
export const SATURN = [{ c: 2877, e: 0.075 }, { c: 4165, e: 0.091 }, { c: 4204, e: 0.131 }];
/** Tsiolkovsky 1929, Cosmic Rocket Trains, section 31: final speed of the last rocket for trains of 1 to 10 rockets, in exhaust speeds, as printed in the NASA translation TT F-243 (1965), p. 257. */
export const TRAIN = [1.386, 1.856, 2.118, 2.325, 2.491, 2.622, 2.735, 2.835, 2.925, 3.005];
