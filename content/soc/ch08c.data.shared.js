// Axelrod's first tournament (1980): mean score of the row program against the column program, 200 moves, payoffs 5, 3, 1, 0.
// Source: A. Rapoport, D. A. Seale, A. M. Colman (2015), "Is Tit-for-Tat the Answer? On the Conclusions Drawn from Axelrod's Tournaments",
// PLoS ONE 10(7): e0134128, Table 2, https://doi.org/10.1371/journal.pone.0134128. Creative Commons Attribution 4.0 (CC BY 4.0). Numbers unchanged.
export const PROGRAMS = ['Tit for tat', 'Tideman & Chieruzzi', 'Nydegger', 'Grofman', 'Shubik', 'Stein & Rapoport', 'Friedman', 'Davis', 'Graaskamp', 'Downing', 'Feld', 'Joss', 'Tullock', 'Name withheld', 'Random'];
export const SHORT = ['TFT', 'Tideman', 'Nydegger', 'Grofman', 'Shubik', 'Stein', 'Friedman', 'Davis', 'Graaskamp', 'Downing', 'Feld', 'Joss', 'Tullock', 'withheld', 'Random'];
export const TABLE = [
  [600, 595, 600, 600, 600, 595, 600, 600, 597, 597, 280, 225, 279, 359, 441],
  [600, 596, 600, 601, 600, 596, 600, 600, 310, 601, 271, 213, 291, 455, 573],
  [600, 595, 600, 600, 600, 595, 600, 600, 433, 158, 354, 374, 347, 368, 464],
  [600, 595, 600, 600, 600, 594, 600, 600, 376, 309, 289, 236, 305, 426, 507],
  [600, 595, 600, 600, 600, 595, 600, 600, 348, 271, 274, 272, 265, 448, 543],
  [600, 596, 600, 602, 600, 596, 600, 600, 319, 200, 252, 249, 280, 480, 592],
  [600, 595, 600, 600, 600, 595, 600, 600, 307, 207, 235, 213, 263, 489, 598],
  [600, 595, 600, 600, 600, 595, 600, 600, 307, 194, 238, 247, 253, 450, 598],
  [597, 305, 462, 375, 348, 314, 302, 302, 588, 625, 268, 238, 274, 466, 548],
  [597, 591, 398, 289, 261, 215, 202, 239, 555, 202, 436, 540, 243, 487, 604],
  [285, 271, 426, 286, 297, 255, 235, 239, 274, 704, 246, 236, 272, 420, 467],
  [230, 214, 409, 237, 286, 254, 213, 252, 244, 634, 236, 224, 273, 390, 469],
  [284, 287, 415, 293, 318, 271, 243, 229, 278, 193, 271, 260, 273, 426, 478],
  [362, 231, 397, 273, 230, 149, 133, 173, 187, 133, 317, 366, 345, 413, 526],
  [442, 142, 407, 313, 219, 141, 108, 137, 189, 102, 360, 416, 419, 300, 450],
];
/** Matches won, as printed in the same table (counted there from unrounded scores or otherwise; our own count from the rounded scores differs for six programs). */
export const PRINTED_WINS = [0, 11, 1, 4, 3, 10, 6, 4, 5, 6, 12, 10, 6, 2, 1];
