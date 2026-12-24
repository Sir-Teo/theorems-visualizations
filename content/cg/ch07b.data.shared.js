// Outlines of the Utah Teapot: control points of cubic pieces, [distance from the axis or x, height].
// Numbers from the three tables in J. F. Blinn, What, Teapots Again?, IEEE CG&A, September 1987, pp. 61–63 (heights already multiplied by 0.75; arbitrary drawing units).
// Utah Teapot, modelled by Martin Newell, University of Utah. The university’s page https://graphics.cs.utah.edu/teapot/ states that the
// teapot model files are freely available for any use, including commercial use, and asks for the name and this credit.
export const BODY = [[1.4, 2.25], [1.3375, 2.38125], [1.4375, 2.38125], [1.5, 2.25], [1.75, 1.725], [2, 1.2], [2, 0.75], [2, 0.3], [1.5, 0.075], [1.5, 0]];
export const LID = [[0, 3], [0.8, 3], [0, 2.7], [0.2, 2.55], [0.4, 2.4], [1.3, 2.4], [1.3, 2.25]];
export const HANDLE_IN = [[-1.6, 1.875], [-2.3, 1.875], [-2.7, 1.875], [-2.7, 1.65], [-2.7, 1.425], [-2.5, 0.975], [-2, 0.75]];
export const HANDLE_OUT = [[-1.5, 2.1], [-2.5, 2.1], [-3, 2.1], [-3, 1.65], [-3, 1.2], [-2.65, 0.7875], [-1.9, 0.45]];
export const SPOUT_IN = [[1.7, 1.275], [2.6, 1.275], [2.3, 1.95], [2.7, 2.25], [2.8, 2.325], [2.9, 2.325], [2.8, 2.25]];
export const SPOUT_OUT = [[1.7, 0.45], [3.1, 0.675], [2.4, 1.875], [3.3, 2.25], [3.525, 2.34375], [3.45, 2.3625], [3.2, 2.25]];
export const HANDLE_SIDE = 0.3, SPOUT_SIDE = [0.66, 0.66, 0.25, 0.25, 0.25, 0.15, 0.15];
/** Leg of a quarter circle in the teapot’s data (Crow 1987: 0.784 for radius 1.4), and the factor on all heights. */
export const TEAPOT_LEG = 0.56, SQUASH = 0.75;
