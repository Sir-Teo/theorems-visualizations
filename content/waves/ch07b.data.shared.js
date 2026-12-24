// Historical measurements for WAVES 7.5 and 7.6. All sources printed before 1901 and in the public domain; numbers typed from page images and checked.
/** Fraunhofer 1821-22, in J. S. Ames (ed.), Prismatic and Diffraction Spectra (1898), p. 17: slit width in Paris inches, then the angles from the middle to the red ends of colour bands 1, 2, 3, 4 in arcseconds. White sunlight, limits judged by eye. */
export const PARIS_INCH = 27.07; // mm
export const FRAUNHOFER = [
  [0.11545, 37.58, 75.5, 113], [0.06098, 71.6, 142.7, 211.7, 284.7], [0.0369, 117.1, 233.3, 348.3], [0.02346, 184, 367.7, 556.3], [0.01237, 348.5, 698, 1046.5, 1394.7],
  [0.0121, 360, 721, 1094, 1449], [0.0102, 416, 836, 1254], [0.00671, 666, 1332.7, 1994, 2675], [0.00642, 671, 1338, 2023, 2698], [0.00337, 1263, 2536, 3840],
  [0.00308, 1411, 2826, 4243], [0.00218, 2010, 4060], [0.00215, 2124.7, 4216], [0.00114, 3893],
];
/** Fresnel 1818, in H. Crew (ed.), The Wave Theory of Light (1900), p. 128: distance slit to micrometer (mm), slit width (mm), number of band intervals measured, their length (mm; mean of four observations). Red light through one coloured glass. */
export const FRESNEL = [[1140, 2, 6, 2.185], [1302, 4, 10, 2.075], [1302, 3, 8, 2.222], [2046, 3, 8, 3.466], [2046, 2, 6, 3.922]];
/** G. B. Airy, Trans. Camb. Phil. Soc. 5 (1835) p. 291: amplitude 2 J1(n)/n for n = 0, 0.2, ... 12. */
export const AIRY = [1, 0.995, 0.9801, 0.9557, 0.9221, 0.8801, 0.8305, 0.7742, 0.7124, 0.6461, 0.5767, 0.5054, 0.4335, 0.3622, 0.2927, 0.2261, 0.1633, 0.1054, 0.053, 0.0067, -0.033, -0.066, -0.0922, -0.1116, -0.1244, -0.131, -0.132, -0.1279, -0.1194, -0.1073, -0.0922, -0.0751, -0.0568, -0.0379, -0.0192, -0.0013, 0.0151, 0.0296, 0.0419, 0.0516, 0.0587, 0.0629, 0.0645, 0.0634, 0.06, 0.0545, 0.0473, 0.0387, 0.0291, 0.019, 0.0087, -0.0013, -0.0107, -0.0191, -0.0263, -0.0321, -0.0364, -0.039, -0.04, -0.0394, -0.0372];
/** The dark rings Airy printed on pp. 287-288. */
export const AIRY_DARK = [3.832, 7.14, 10.17];
