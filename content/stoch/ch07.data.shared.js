// Data for STOCH 7.2. Numbers quoted from Table 1 (p. 605) of A. Gelman, G. O. Roberts and W. R. Gilks, "Efficient Metropolis
// Jumping Rules", Bayesian Statistics 5 (1996), 599–607. Best jump size (by efficiency, 21 grid values, one million steps each)
// for d independent standard normals and a normal jump, the efficiency found, and the acceptance rate there.
export const TABLE = [[1, 2.4, 0.233, 0.441], [2, 1.7, 0.136, 0.352], [3, 1.39, 0.098, 0.316], [4, 1.25, 0.076, 0.279], [5, 1.1, 0.062, 0.275], [6, 1, 0.053, 0.266], [7, 0.93, 0.047, 0.261], [8, 0.87, 0.041, 0.255], [9, 0.8, 0.037, 0.261], [10, 0.74, 0.034, 0.267]].map(([d, sigma, efficiency, rate]) => ({ d, sigma, efficiency, rate }));
