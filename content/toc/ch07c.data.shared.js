// TOC 7.9 and 7.10: step counts of our own simulating machines, counted by running them (ch07c.model.shared.js); the tests repeat the runs.
/** [m, the number in X₁ at the start; instructions, logarithmic cost (Cook and Reckhow 1973), steps of the five-tape Turing machine]. */
export const RUNS = {"double":[[1,5,7,162],[2,8,12,330],[4,14,31,804],[8,26,102,2356],[16,50,357,8352],[32,98,1284,35732],[64,194,4739,181944],[128,386,17922,1075068]],"table":[[1,13,33,951],[2,22,66,2317],[4,40,145,6753],[8,76,337,22920],[16,148,824,88699],[32,292,1971,364597],[64,580,4648,1552320],[128,1156,10799,6720405]]};
/** 0ⁿ1ⁿ on the universal machine: PRICE[n][i] = [length of the description, steps of U for the 2n²+2n+1 steps of M], with PADS[i] useless rules added. */
export const PADS = [0,8,16,24,32,40];
export const PRICE = [[[205,112],[349,400],[547,765],[707,1085],[867,1405],[1027,1725]],[[205,1075],[349,2227],[547,3757],[707,5037],[867,6317],[1027,7597]],[[205,2907],[349,6075],[547,10277],[707,13797],[867,17317],[1027,20837]],[[205,5619],[349,11955],[547,20337],[707,27377],[867,34417],[1027,41457]],[[205,9211],[349,19867],[547,33937],[707,45777],[867,57617],[1027,69457]],[[205,13683],[349,29811],[547,51077],[707,68997],[867,86917],[1027,104837]]];
/** Universal Turing machines as (states, symbols): Neary and Woods 2009 and their survey of 2011. */
export const SMALL = { standard: [[2, 18], [3, 9], [4, 6], [5, 5], [6, 4], [9, 3], [15, 2]], weak: [[2, 4], [3, 3], [6, 2]], tame: [[2, 2], [3, 2]] };
