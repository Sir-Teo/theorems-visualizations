// Data for CRYPTO 7.6 and 7.7. Numbers computed for this page are marked "ours"; the rest are facts taken from the named sources.

/** Ours, exact: how many primes have exactly k bits (sieve). */
export const PRIME_COUNT = { 8: 23, 10: 75, 12: 255, 14: 872, 16: 3030, 18: 10749, 20: 38635, 22: 140336, 24: 513708, 26: 1894120 };
/** Ours, seeded searches among odd k-bit numbers: [k, searches, mean number of draws, standard error]. */
export const SIMULATED = [[32, 4000, 10.82, 0.16], [64, 4000, 22.24, 0.35], [128, 3000, 44.63, 0.81], [256, 1500, 85.69, 2.12], [512, 500, 180.92, 8.84], [1024, 120, 400.03, 37.27]];
/** Ours, exact: all odd k-bit numbers. sums[t − 1] = sum over the composites of (share of false witnesses)^t; worst = largest share, taken by the number `at`. */
export const LIARS = {"12":{"k":12,"primes":255,"composites":769,"strong":{"sums":[2.7607098,0.10863667,0.011094463,0.0015159306,0.0002348761,0.000038809789,0.0000066427277,0.0000011599691,2.0493943e-7,3.6462132e-8],"worst":0.18,"at":2701},"fermat":{"sums":[9.9041423,1.9107429,1.037544,0.69766508,0.49787853,0.36362008,0.26859895,0.1996933,0.1490633,0.1115691],"worst":0.7659574468085106,"at":2821}},"16":{"k":16,"primes":3030,"composites":13354,"strong":{"sums":[7.9762571,0.31136302,0.038785125,0.0067732079,0.0013741635,0.00030080847,0.000068681477,0.00001608384,0.0000038283038,9.2126226e-7],"worst":0.24731182795698925,"at":38503},"fermat":{"sums":[34.339959,5.3390254,2.7855097,1.9253736,1.464429,1.1633235,0.94688857,0.78290233,0.65454497,0.55183773],"worst":0.8888888888888888,"at":46657}},"20":{"k":20,"primes":38635,"composites":223509,"strong":{"sums":[23.537371,1.0874881,0.15820527,0.029882388,0.0062906517,0.0014026771,0.00032384676,0.000076475572,0.000018335001,0.0000044415038],"worst":0.24945770065075923,"at":954271},"fermat":{"sums":[116.03641,17.223887,8.6862155,5.8201676,4.3588659,3.4510399,2.8221254,2.3569897,1.998368,1.7140369],"worst":0.9391304347826087,"at":1024651}}};
/** FIPS 186-5, Table B.1: fewest rounds of Miller–Rabin for random primes p and q: [bits, rounds for an error chance of 2^-100]. */
export const FIPS_ROUNDS = [[1024, 4], [1536, 3], [2048, 2]];
/** Heninger, Durumeric, Wustrow & Halderman 2012, extended version: share of hosts whose RSA key was opened by a shared prime. */
export const SHARED = { tls: 0.005, ssh: 0.0003 };

/** Published factorisations of RSA challenge numbers, each larger than all before it: name, bits, year, month, day, source of the date. Wikipedia is "RSA numbers", text of 23 December 2026 (CC BY-SA 4.0; facts only). Products checked by script. */
export const RECORDS = [
  ['RSA-100', 330, 1991, 4, 1], ['RSA-110', 364, 1992, 4, 14], ['RSA-120', 397, 1993, 6, 9], ['RSA-129', 426, 1994, 4, 26], ['RSA-130', 430, 1996, 4, 10], ['RSA-140', 463, 1999, 2, 2], ['RSA-155', 512, 1999, 8, 22], ['RSA-160', 530, 2003, 4, 1],
  ['RSA-576', 576, 2003, 12, 3], ['RSA-200', 663, 2005, 5, 9], ['RSA-768', 768, 2009, 12, 12], ['RSA-240', 795, 2019, 12, 2, 'announcement'], ['RSA-250', 829, 2020, 2, 28, 'announcement'], ['RSA-260', 862, 2026, 9, 3, 'E. Lu, company blog'], ['RSA-896', 896, 2026, 9, 19, 'S. Weis, own page'],
].map(([name, bits, year, month, day, source = 'date from Wikipedia']) => ({ name, bits, year, source, date: `${day} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][month - 1]} ${year}`, when: year + (month - 1 + (day - 1) / 31) / 12 }));

/** Published estimates for factoring a 2048-bit RSA modulus on a quantum computer. All assume a gate error of 0.1%, a code cycle of 1 microsecond and a reaction time of 10 microseconds.
    Webster et al.: numbers of the text of version 2 (5 May 2026); its Table VI has slightly fewer qubits (94,000 for a month, 135,000 for a week, 381,000 for a day). Version 1 (12 February 2026) had 151,000 for a week, 471,000 for a day, 1 million for ten hours; the design below 100,000 is in both, so `when` is February. */
export const QUANTUM = [
  { who: 'Gidney & Ekerå', when: 2019.4, status: 'preprint 2019, journal 2021', grid: true, points: [[1 / 3, 2e7]] },
  { who: 'Gidney', when: 2025.4, status: 'preprint, May 2025', grid: true, points: [[4.96, 897864]] },
  { who: 'Webster et al.', when: 2026.12, status: 'preprint, February 2026, revised in May', grid: false, points: [[1 / 3, 1e6], [1, 4e5], [7, 139000], [30, 1e5, 'fewer than']] },
];
