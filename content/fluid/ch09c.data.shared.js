// Data for FLUID 9.10 and 9.11.
/** Planetary waves. m = waves round the globe; entries run over n − m = 0, 1, 2, 3, 4. Periods in days.
 *  wind: predictions with December–February winds (Kasahara 1980), and seen: found in 1958–1997 reanalysis; both from Madden 2007, Tables 1 and 4 (CC BY 4.0).
 *  peak: periods of the observed coherence peaks that the paper states (p. 578); null where it gives none. */
export const PLANETARY = {
  1: { wind: [1.20, 4.85, 9.91, 18.39, 28.08], seen: [1, 1, 1, 1, 1], peak: [1.2, 5, 10, 16, 25] },
  2: { wind: [1.71, 3.84, 7.27, 14.23, 21.47], seen: [1, 1, 1, 1, 1], peak: [null, null, null, null, null] },
  3: { wind: [2.30, 4.28, 7.40, 13.65, null], seen: [1, 1, 1, 0, 0], peak: [null, null, null, null, null] },
  4: { wind: [2.90, 5.21, 8.20, 13.55, null], seen: [1, 1, 0, 0, 0], peak: [null, 6.5, null, null, null] }, // 6.5 stands for "between 6 and 7 days"
};
/** Speed of sound in argon extrapolated to zero pressure: [temperature (K), speed (m/s)].
 *  Computed as a₀·√(A₀/a₀²) from Tables 7 and A2 of Moldover, Boyes, Meyer & Goodwin, J. Res. NIST 104(1), 1999. */
export const ARGON = [[217.095, 9544464, 88.82605], [234.3156, 10296361, 88.84858], [253.15, 11117708, 88.87387], [273.16, 11989200, 88.90141], [293.13, 12857689, 88.92949], [302.9166, 13282850, 88.94344]].map(([T, A, mm]) => [T, Math.sqrt(A) * mm * 1e-3]);
