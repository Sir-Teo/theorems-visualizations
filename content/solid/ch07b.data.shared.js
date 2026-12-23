// Data of SOLID 7.7 and 7.8. Measured numbers are quoted as facts from the two papers named; neither states an open licence, so no figure or layout is copied.
/** Zarembski & Choros 1979, Table 1: load on one rail (lb) and deflection of the rail under it (inch), in the order measured.
 *  Laboratory track in a test pit: 136 RE rail, wooden ties 19½ inches apart, limestone ballast. */
export const LOADING = [[641.9, 0.0013], [1867.4, 0.006], [2135.9, 0.0076], [3583.1, 0.0119], [4586.9, 0.0154], [5695.6, 0.0191], [6804.4, 0.0224], [7808.2, 0.0257], [9990.7, 0.0321], [12185, 0.0384], [15476.3, 0.0472], [17588.8, 0.0541], [19771.4, 0.0588], [21930.6, 0.0636], [25151.9, 0.0704], [27486.2, 0.0755], [29738.8, 0.0797], [32936.7, 0.0854], [35247.7, 0.0894], [37535.3, 0.0933], [39566.1, 0.0975], [45285.1, 0.1063], [50268.8, 0.1144]];
export const UNLOADING = [[50222.1, 0.1166], [44246.3, 0.1111], [38188.9, 0.1048], [35983, 0.1019], [33835.4, 0.0987], [31524.5, 0.0954], [28128.1, 0.0899], [26097.3, 0.0868], [23751.3, 0.0825], [20553.4, 0.0759], [18382.5, 0.0714], [16153.2, 0.0659], [13932.3, 0.0597], [10807.7, 0.0507], [8496.8, 0.0435], [6501, 0.0366], [5333.8, 0.032], [4423.5, 0.0283], [3443.1, 0.0224], [2205.9, 0.017], [1283.9, 0.0117], [543.6, 0.0072], [175.1, 0.0047]];
/** Rail stiffness that reproduces the printed moduli: E = 29·10⁶ lb/in², I = 94.7 in⁴ (inferred from the table, not stated in the paper). In N m². */
export const EI_136RE = 29e6 * 94.7 * 4.4482216152605 * 0.0254 ** 2;
/** Second moment of area (cm⁴) and mass (kg/m) of two European rails, British Steel brochure. */
export const RAILS = { '54E1': { I: 2337.9, m: 54.77 }, '60E1': { I: 3038.3, m: 60.21 } };
/** Anderson 2018, Table 1: thickness of ten aluminium bars (inch) and measured lowest bending frequency (Hz). All 12 inches long and 3 inches wide, ends free. */
export const BARS = [[1 / 8, 183], [1 / 4, 355], [3 / 8, 528], [1 / 2, 728], [5 / 8, 913], [3 / 4, 1100], [1, 1428], [1.5, 2091], [2, 2666], [3, 3731]];
/** Computed for this page: plane-stress cantilever, root fully clamped, parabolic end shear, ν = 0.3. Quadratic finite elements, three meshes agree within 0.0006.
 *  Rows: length ÷ depth, tip deflection of the axis ÷ (PL³/3EI). */
export const CLAMPED = [[1, 1.7404], [1.5, 1.3271], [2, 1.1824], [3, 1.0794], [5, 1.0274], [10, 1.006], [20, 1.0011]];
