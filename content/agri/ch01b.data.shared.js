// Data for AGRI 1.5–1.7. Every number is printed in, or taken from, the source named beside it.

/* ── 1.5 Women’s share, by what is counted ──
   hours:   share of the hours of family labour in crops, household surveys 2009–2011. Palacios-Lopez, Christiaensen & Kilic 2015,
            World Bank WPS7282, Table 1 (CC BY 3.0 IGO).
   workers: women among people employed in agriculture, 2024, modelled estimates (ILO), rounded from FAOSTAT, Employment Indicators:
            Agriculture and agrifood systems, updated 17 June 2026 (CC BY 4.0).
   holders: women among civil holders, FAOSTAT, World Census of Agriculture, updated 27 April 2026 (CC BY 4.0); [per cent, census year]. */
export const SHARES = [
  { id: 'world', name: 'World', workers: 40.5 },
  { id: 'africa', name: 'Africa', workers: 44.1 },
  { id: 'six', name: 'six African countries', short: '6 in Africa', hours: 40 },
  { id: 'uganda', name: 'Uganda', hours: 56, workers: 52.3, holders: [21.1, '2008/09'] },
  { id: 'tanzania', name: 'Tanzania', hours: 52, workers: 50.3, holders: [20.3, '2007/08'] },
  { id: 'malawi', name: 'Malawi', hours: 52, workers: 52.4 },
  { id: 'nigeria', name: 'Nigeria', hours: 37, workers: 33.9 },
  { id: 'ethiopia', name: 'Ethiopia', hours: 29, workers: 35.5, holders: [18.7, '2001/02'] },
  { id: 'niger', name: 'Niger', hours: 24, workers: 48.3, holders: [6.7, '2004–2008'] },
  { id: 'nepal', name: 'Nepal', workers: 57.4, holders: [32.4, '2021'] },
  { id: 'india', name: 'India', workers: 40.5, holders: [14.0, '2015/16'] },
  { id: 'usa', name: 'United States', short: 'USA', workers: 29.0, holders: [36.3, '2022'] },
];

/** The sentence at five stops. The first four as quoted by Palacios-Lopez and others 2015 (footnote 4), the fifth from FAO 2011 (box and note 3).
    `key` says whether two stops give the same thing: equal keys, no change. */
export const STOPS = [
  { year: '1972', who: 'UN Economic Commission for Africa', what: ['labour supplied to farming', 'labour'], where: ['the continent of Africa', 'africa'], number: ['60–80%', '60'] },
  { year: '1984', who: 'FAO', what: ['the farm labour force', 'force'], where: ['many countries south of the Sahara', 'ssa'], number: ['70–90%', '70'] },
  { year: '1991', who: 'Momsen', what: ['food produced', 'food'], where: ['developing countries', 'developing'], number: ['60–80%', '60'] },
  { year: '1995', who: 'FAO', what: ['labour used to produce food', 'foodlabour'], where: ['Sub-Saharan Africa', 'ssa'], number: ['60–80%', '60'] },
  { year: '2011', who: 'FAO, who doubt it', what: ['labour in farming', 'labour'], where: ['developing countries', 'developing'], number: ['60–80%', '60'] },
];

/* ── 1.6 Climate normals 1991–2020 ──
   Monthly rain (mm) and mean daily maximum and minimum (°C): WMO Climatological Standard Normals 1991–2020, NOAA NCEI accession 0253808
   version 6.6; a short extract, cited as facts. The Cusco station is Granja Kcayra, 3,214 m.
   et0 (mm a month): our own sum over the days of the month, Hargreaves formula of FAO Paper 56, chapter 3. */
export const STATIONS = {
  kano: { name: 'Kano', country: 'Nigeria', rain: [0, 0, 0.3, 14, 70.1, 160.4, 306.9, 400.4, 175.2, 21.8, 0, 0], tmax: [29.4, 33.1, 37, 39.5, 38.2, 34.8, 31.7, 30.3, 32.1, 34.5, 33.7, 30.3], tmin: [13.2, 16.4, 20.5, 24.6, 25.4, 23.7, 22.2, 21.5, 22, 20.9, 16.3, 13.5], et0: [142.1, 154.1, 200.7, 205.6, 195.9, 165.8, 150.9, 142.2, 147.5, 167.6, 158.3, 142.2] },
  maradi: { name: 'Maradi', country: 'Niger', rain: [0, 0, 0.3, 2.8, 22.5, 61.2, 142.1, 195.7, 91.3, 8.1, 0, 0], tmax: [36, 39, 41.7, 43.4, 43.1, 41, 37.5, 35.1, 37.5, 39.1, 38.1, 35.7], tmin: [10.1, 13, 16.3, 20.5, 22.1, 20.6, 19.9, 19.9, 20.2, 18.2, 13.8, 10.8], et0: [183.5, 194.9, 248.6, 254.7, 256.9, 234.6, 215.3, 194.4, 200, 209.4, 187.2, 174.6] },
  cusco: { name: 'Cusco', country: 'Peru', rain: [145.8, 126.4, 97.3, 33.1, 6.3, 3.7, 4.2, 5.2, 14.5, 43.6, 71.1, 114.9], tmax: [20.2, 20.2, 20.4, 20.9, 21.3, 20.9, 20.8, 21.5, 21.9, 21.9, 22.2, 20.9], tmin: [7.4, 7.5, 6.8, 4.4, 1, -0.8, -1.3, 0.5, 3.3, 5.4, 6.3, 6.9], et0: [133, 117.5, 125.8, 116.5, 112, 100.4, 106.8, 121.6, 131.8, 143.7, 144.1, 139.6] },
  ludhiana: { name: 'Ludhiana', country: 'India', rain: [28, 36.2, 27, 17.5, 21.2, 87.4, 217.1, 187.2, 138.4, 18.8, 3.9, 8.6], tmax: [17.9, 21.8, 27.3, 34.8, 39, 38, 34.1, 33.4, 33.1, 31.9, 27.1, 20.9], tmin: [6.1, 8.7, 13, 18.2, 23.5, 26.1, 26.6, 25.9, 23.5, 17.3, 11.2, 6.8], et0: [62, 79.6, 130.5, 186.4, 224.7, 199.4, 155.2, 142.5, 132.4, 126.9, 90.1, 66.9] },
  sapporo: { name: 'Sapporo', country: 'Japan', rain: [108.4, 91.9, 77.6, 54.6, 55.5, 60.4, 90.7, 126.8, 142.2, 109.9, 113.8, 114.5], tmax: [-0.4, 0.4, 4.5, 11.7, 17.9, 21.8, 25.4, 26.4, 22.8, 16.4, 8.7, 2], tmin: [-6.4, -6.2, -2.4, 3.4, 9, 13.4, 17.9, 19.1, 14.8, 8, 1.6, -4], et0: [13.8, 18.7, 37.5, 69.6, 106.9, 120.6, 127.1, 113.9, 83.1, 52.2, 24.9, 14.2] },
};
/** A handful of dates from the FAO Crop Calendar (read December 2026), [day, month]; sow and harvest windows, and our choice of days in the field.
    kc: crop coefficients at start, middle and end; stages: days per stage, FAO Paper 56, chapter 6, tables 11 and 12. */
const CEREAL = { kc: [0.3, 1.15, 0.4], stages: [20, 30, 60, 40] };
export const CROPS = {
  maradi: { crop: 'sorghum', zone: 'the Sahel zone of Niger', sow: [[1, 6], [30, 7]], harvest: [[30, 10], [30, 11]], days: 120, kc: [0.3, 1.05, 0.55], stages: [20, 35, 40, 30] },
  cusco: { crop: 'quinoa', zone: 'the Sierra of Peru', sow: [[1, 9], [30, 11]], harvest: [[1, 3], [31, 5]], days: 180, ...CEREAL },
  ludhiana: { crop: 'wheat', zone: 'Central Punjab in Pakistan', sow: [[1, 11], [15, 12]], harvest: [[15, 3], [30, 4]], days: 150, ...CEREAL },
};

/* ── 1.7 Uganda: slope of log maize yield on log plot area (GPS) ──
   Gourlay, Kilic & Lobell 2017, World Bank WPS8192, Table 4, all plots, cross-sections, numbers of plots from Table 3 (CC BY 3.0 IGO).
   sign: the paper’s mark, the slope differs from 0 at the 1, 5 or 10 per cent level. */
export const UGANDA = [
  { how: 'report', name: 'farmer’s report, 2015', slope: -0.708, n: 440, sign: 1 },
  { how: 'report', name: 'farmer’s report, 2016', slope: -0.731, n: 240, sign: 1 },
  { how: 'scale', name: 'sample square, 2015', slope: 0.066, n: 440, sign: 0 },
  { how: 'scale', name: 'sample square, 2016', slope: 0.138, n: 440, sign: 5 },
  { how: 'scale', name: 'whole plot weighed, 2016', slope: -0.093, n: 200, sign: 0 },
  { how: 'scale', name: 'satellite, 2015', slope: 0.273, n: 440, sign: 10 },
];
