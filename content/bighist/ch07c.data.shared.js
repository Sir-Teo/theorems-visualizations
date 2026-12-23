// Data for BIGHIST 7.7-7.9 (Columbian exchange, epidemics, the 1610 CO2 dip). Every row names its source.
// ── 7.7 ── Dated records. Coordinates are our approximate markers. A row dates a record, not a first arrival.
/** Rows of the timeline: [key, label, kind, direction]; direction 'in' = to the Americas, 'out' = from the Americas. */
export const ROWS = [
  ['potato', 'potato', 'crop', 'out'], ['maize', 'maize', 'crop', 'out'], ['sweet', 'sweet potato', 'crop', 'out'], ['pepper', 'chilli pepper', 'crop', 'out'], ['tomato', 'tomato', 'crop', 'out'], ['cacao', 'cacao', 'crop', 'out'],
  ['sugar', 'sugar cane', 'crop', 'in'], ['wheat', 'wheat', 'crop', 'in'], ['stock', 'cattle, pigs', 'animal', 'in'], ['horse', 'horses', 'animal', 'in'],
  ['smallpox', 'smallpox', 'microbe', 'in'], ['measles', 'measles', 'microbe', 'in'], ['malaria', 'malaria', 'microbe', 'in'], ['syphilis', 'syphilis (?)', 'microbe', 'out'],
  ['taken', 'people coerced', 'people', 'in'],
];
/** [row, first year, last year, lon, lat, place, what the record says, source key]. */
export const EVENTS = [
  ['maize', 1493, 1493, -6, 37.4, 'Spain', 'first record in Europe, brought from the Caribbean', 'TC'],
  ['pepper', 1493, 1493, -3.7, 40.4, 'Spain', 'peppers present by this date, in Spain and in Africa', 'NQ'],
  ['sugar', 1493, 1493, -71, 19.9, 'Hispaniola', 'cane carried from the Canary Islands on Columbus’s second voyage', 'NQ'],
  ['stock', 1493, 1493, -71, 19.9, 'Hispaniola', 'cattle loaded in the Canary Islands, and pigs, land with Columbus’s second fleet', 'SD'],
  ['horse', 1493, 1493, -71, 19.9, 'Hispaniola', 'horses land with the same fleet; the genus had evolved in North America and died out there', 'SM'],
  ['wheat', 1494, 1494, -71, 19.9, 'Hispaniola', 'sown in January at La Isabela and harvested in March, but wheat never took root in the Antilles', 'SM'],
  ['syphilis', 1495, 1495, 14.3, 40.8, 'Italy', 'an epidemic in the army of Charles VIII spreads with its disbanded soldiers', 'BA'],
  ['taken', 1493, 1518, -70.7, 18.7, 'Hispaniola', 'Spanish colonists force Taíno people to mine gold and to serve them; 12,000 are left before the first smallpox', 'LB'],
  ['taken', 1495, 1495, -70.7, 19.6, 'Hispaniola', 'Columbus loads five hundred enslaved Taíno people for Spain; three hundred survive the voyage', 'WH'],
  ['taken', 1500, 1550, -83, 13, 'Caribbean', 'Spanish raiders carry captives from Central America, northern South America and Florida to Hispaniola and other settlements', 'WH'],
  ['taken', 1509, 1509, -69.9, 18.5, 'Santo Domingo', 'enslaved Africans are brought by this date to work sugar', 'NQ'],
  ['maize', 1500, 1600, 5, 5, 'West Africa', 'grown along the coast from the Gambia to São Tomé during this century; who brought it is not documented', 'MI'],
  ['maize', 1517, 1517, 12.5, 41.9, 'Rome', 'most likely the earliest images, in frescoes', 'TC'],
  ['smallpox', 1518, 1518, -70.7, 18.7, 'Hispaniola', 'breaks out in December among people returning from the mines; friars report almost a third dead', 'LB'],
  ['horse', 1519, 1519, -96.1, 19.2, 'Mexico', 'the first European horses on the mainland', 'TA'],
  ['smallpox', 1520, 1520, -96.4, 19.5, 'near Veracruz', 'lands in April with the expedition of Narváez and reaches the Valley of Mexico', 'MC'],
  ['stock', 1520, 1529, -97.8, 22.2, 'Gulf coast of Mexico', 'cattle present by the 1520s', 'DE'],
  ['sugar', 1526, 1526, -35, -8, 'Brazil', 'sugar exported to Lisbon by this date', 'NQ'],
  ['measles', 1531, 1531, -99.1, 19.4, 'central Mexico', 'the first measles epidemic there', 'MC'],
  ['malaria', 1437, 1617, -77.8, -6.8, 'Peru', 'vivax parasites, traced to European colonisers, in one person radiocarbon-dated to this range', 'MA'],
  ['maize', 1539, 1539, 10, 50, 'Germany', 'reported in gardens almost everywhere', 'TC'],
  ['pepper', 1540, 1540, 110, -2, 'East Indies', 'present by this date', 'NQ'],
  ['pepper', 1542, 1542, 75, 13, 'India', 'present by this date', 'NQ'],
  ['horse', 1516, 1599, -106, 37, 'western North America', 'Indigenous peoples adopt horses; modelled range, median about 1544', 'TA'],
  ['tomato', 1544, 1544, 11.3, 43.8, 'Italy', 'first mentioned in European texts', 'NQ'],
  ['maize', 1545, 1555, 103, 30, 'China', 'arrives about the middle of the century by three routes', 'CK'],
  ['potato', 1567, 1567, -15.4, 28.1, 'Canary Islands', 'shipped to Antwerp: the first evidence of cultivation outside South America', 'NX'],
  ['pepper', 1569, 1569, 19, 47.2, 'Hungary', 'first mention of paprika', 'NQ'],
  ['potato', 1573, 1573, -6, 37.4, 'Seville', 'bought by a hospital', 'NX'],
  ['taken', 1570, 1579, -72, -13.5, 'Peru', 'Viceroy Toledo resettles scattered Andean people in larger planned villages, where infection spreads faster', 'LB'],
  ['sweet', 1576, 1576, 102.7, 25, 'Yunnan', 'first mention in a Chinese gazetteer (this date is disputed)', 'JI'],
  ['cacao', 1590, 1590, 8.7, 3.5, 'Fernando Po', 'first cultivated outside the Americas', 'NQ'],
  ['potato', 1601, 1601, 12.6, 43.7, 'Italy and Germany', 'grown in gardens', 'NX'],
  ['potato', 1660, 1724, 7.5, 48.3, 'Alsace', 'becomes a field crop; historians date it to 1660 or to 1714–24', 'NX'],
  ['potato', 1670, 1670, 3.2, 51, 'West Flanders', 'harvested as a field crop', 'NX'],
  ['potato', 1672, 1681, 72.9, 19, 'India', 'first written accounts', 'NX'],
  ['potato', 1680, 1683, 131, 33, 'Japan', 'grown as cattle feed', 'NX'],
  ['potato', 1699, 1699, -2.6, 53.8, 'Lancashire', 'very common, having come from Ireland', 'NX'],
  ['potato', 1725, 1725, 12.5, 58, 'Sweden', 'introduced by Alströmer; a royal edict still had to urge it in 1764', 'NX'],
  ['sweet', 1733, 1768, 113, 34, 'northern and inland China', 'first mentions province by province', 'JI'],
  ['potato', 1744, 1744, 14, 52.5, 'Prussia', 'the king hands out seed potatoes and orders people to plant them', 'NX'],
  ['potato', 1758, 1758, 8, 60.5, 'Norway', 'first cultivated', 'NX'],
  ['potato', 1772, 1773, 174, -39, 'New Zealand', 'landed by Cook and Marion du Fresne; Māori growers adopted it widely after 1793', 'NX'],
  ['potato', 1793, 1793, 85.3, 27.7, 'Nepal', 'cultivation described', 'NX'],
  ['potato', 1800, 1800, 103, 27, 'south-west China', 'has replaced barley and oats by this date', 'NX'],
];
export const SOURCES = {
  NQ: 'Nunn & Qian 2010', NX: 'Nunn & Qian 2011, appendix', TC: 'Tenaillon & Charcosset 2011', SM: 'Sánchez de Mora 2024', BA: 'Barquera et al. 2024', LB: 'Livi Bacci 2005', WH: 'Wheat, Lowcountry Digital History Initiative',
  SD: 'Delsol et al. 2023; Sánchez de Mora 2024', MI: 'Miracle 1965, abstract', TA: 'Taylor et al. 2023', MC: 'McCaa', DE: 'Delsol et al. 2023', MA: 'Michel et al. 2024', CK: 'Chen & Kung 2015', JI: 'Jia 2011',
};
/** Cited totals, rounded by us, of the 2010 SlaveVoyages estimates (all years, thousands of people). Not the database tables. */
export const TRADE = { embarked: 12520, landed: 10700,
  /** [from, to, thousands of people embarked]: century totals. */
  centuries: [[1501, 1600, 277], [1601, 1700, 1877], [1701, 1800, 6481], [1801, 1867, 3874]],
  /** [region, lon, lat, thousands embarked, label place]. */
  africa: [['Senegambia', -16, 14, 760], ['Sierra Leone', -12.5, 8.5, 390], ['Windward Coast', -8, 5.2, 340], ['Gold Coast', -1.5, 5, 1210], ['Bight of Benin', 2.6, 6.4, 2000], ['Bight of Biafra', 8, 4.2, 1590], ['West Central Africa', 12.8, -8, 5690], ['South-east Africa', 39, -17, 540]],
  /** [region, lon, lat, thousands landed]. */
  landing: [['Brazil', -39, -12, 4860], ['British Caribbean', -65, 15.5, 2320], ['Spanish Americas', -80, 21, 1290], ['French Caribbean', -72.5, 18.5, 1120], ['Dutch Americas', -56, 5.5, 440], ['mainland North America', -79, 33.5, 390], ['Danish West Indies', -62, 19.5, 110]] };
/** Nunn & Qian working paper 2009, Table 5 and Table 3 (standard error): means over Old World countries. */
export const POTATO = { before: -0.52, after: 0.36, beta: 1.364, se: 0.306, suit: 0.0778 };
/** Guinnane 2023, Table 4: the published 2011 regression on ln(potato land), run on four samples. [key, label, estimate, s.e., n]. */
export const RERUN = [['all', 'as published', 0.0325, 0.0116, 1552], ['afr', 'no African clones', 0.0296, 0.0172, 1108], ['clone', 'no clones at all', 0.0575, 0.0209, 712], ['noafr', 'no Africa', 0.0207, 0.0184, 964]];

// ── 7.8 ──
/** Central Mexico after Cook & Borah 1979, millions. */
export const COOK_BORAH = [[1518, 25.2], [1532, 16.8], [1548, 6.3], [1568, 2.65], [1585, 1.9], [1595, 1.375], [1605, 1.075]];
/** Epidemics of central Mexico named by McCaa, [year, disease key, label]. */
export const RECORDED = [[1520, 'a', 'smallpox'], [1531, 'b', 'measles'], [1532, 'a', 'smallpox'], [1538, 'a', 'smallpox'], [1545, 'c', 'cocoliztli'], [1576, 'd', 'matlazahuatl']];
/** Estimates for 1519 and 1595 as tabulated by McCaa: [author, area, 1519 low, high, 1595 low, high, fall % low, high]. */
export const MEXICO = [['Rosenblat', 'Mexico', 4.5, 4.5, 3.5, 3.5, 22, 22], ['Aguirre Beltrán', 'Mexico', 4.5, 4.5, 2, 2, 56, 56], ['Zambardino', 'Mexico', 5, 10, 1.1, 1.7, 64, 89], ['Mendizábal', 'Mexico', 8.2, 8.2, 2.4, 2.4, 71, 71], ['Cook & Simpson', 'Mexico', 10.5, 10.5, 2.1, 3, 71, 80], ['Cook & Borah', 'Mexico', 18, 30, 1.4, 1.4, 78, 95],
  ['Whitmore', 'Valley of Mexico', 1.3, 2.7, 0.1, 0.4, 69, 96], ['Gibson', 'Valley of Mexico', 1.5, 1.5, 0.2, 0.2, 87, 87], ['Sanders', 'Valley of Mexico', 1, 1.2, 0.1, 0.1, 90, 90]];
/** Hemisphere in 1492, millions [author, low, high, central]. Kroeber follows from the 29% loss Koch et al. list for them against 6 million; the others are from Koch et al. and Livi Bacci. */
export const HEMISPHERE = [['Kroeber', 8.4, 8.4, 8.4], ['Livi Bacci', 30, 40, 35], ['Clark', 40, 41, 40.5], ['Denevan', 54, 54, 54], ['Koch et al.', 44.8, 78.2, 60.5], ['Dobyns', 112, 112, 112]];
/** Regions before contact, millions, as reviewed by Koch et al. [region, lowest, highest, commonly favoured low, high]. */
export const REGIONS = [['Hispaniola', 0.06, 8, null, null], ['Mexico', 3, 52, 20, 20], ['Central America', 0.8, 13.5, 4.75, 6], ['Inca lands', 4.1, 43.8, 20, 20], ['Amazonia', 1, 20, 8, 20], ['USA, Canada', 0.9, 18, 2.8, 5.7]];
/** Loss as quoted by Koch et al., % [region, low, high, note]; null = no usable estimate. Hispaniola follows from Livi Bacci’s 200,000-300,000 people in 1492 and 12,000 in 1518. */
export const LOSSES = [['Hispaniola', 94, 96], ['Mexico', 87, 87], ['Central America', 90, 90], ['Inca lands', 93, 93], ['Amazonia', null, null], ['USA, Canada', null, null]];

// ── 7.9, land and carbon ── Hectares used per person: [label, ha]. Koch et al. 2019, Tables 1 and 2.
export const HECTARES = [['Pongratz', 0.18], ['HYDE 3.1', 0.67], ['Koch et al.', 1.04], ['Lewis & Maslin', 1.3], ['Ruddiman', 2], ['KK10', 6.25]];
/** Fall of CO2 and its duration (King et al. 2024) and mean land sink 1570-1620 with 1 s.d., PgC a year. */
export const CORES = { law: { name: 'Law Dome', fall: 9.9, years: 84, sink: 0.47, sd: 0.19, color: 'orange' }, wais: { name: 'WAIS Divide', fall: 6.7, years: 117, sink: 0.24, sd: 0.1, color: 'blue' }, sky: { name: 'Skytrain', fall: 8, years: 157, sink: 0.28, sd: 0.13, color: 'green' } };

// ── 7.9 ── King et al. 2024 (Nature Communications), Supplementary Data 1, CC BY 4.0. Extracted without other changes.
/** Smoothing splines (50-year cut-off) of CO2 in ppm, every second year from 1350. Skytrain is covered 1454-1685 only. */
export const CO2_START = 1350, CO2_STEP = 2;
export const CO2 = {
  law: [280.56,280.38,280.23,280.11,280.02,279.96,279.91,279.89,279.88,279.88,279.9,279.93,279.96,280,280.04,280.07,280.11,280.13,280.15,280.16,280.15,280.12,280.09,280.04,279.98,279.92,279.87,279.82,279.79,279.77,279.76,279.79,279.83,279.91,280,280.11,280.23,280.38,280.53,280.69,280.86,281.02,281.16,281.26,281.35,281.4,281.43,281.42,281.39,281.33,281.24,281.13,280.99,280.84,280.68,280.52,280.37,280.24,280.13,280.04,279.99,279.98,280.01,280.07,280.16,280.27,280.41,280.56,280.73,280.92,281.11,281.31,281.51,281.71,281.91,282.09,282.27,282.43,282.58,282.71,282.83,282.94,283.03,283.11,283.17,283.22,283.25,283.28,283.28,283.28,283.26,283.22,283.18,283.12,283.06,282.99,282.91,282.83,282.74,282.66,282.57,282.49,282.41,282.34,282.28,282.23,282.19,282.16,282.13,282.09,282.04,281.97,281.88,281.75,281.58,281.35,281.07,280.72,280.3,279.79,279.2,278.53,277.82,277.08,276.33,275.6,274.91,274.28,273.72,273.26,272.92,272.7,272.6,272.61,272.71,272.89,273.14,273.45,273.78,274.15,274.52,274.9,275.27,275.62,275.94,276.23,276.48,276.69,276.86,276.99,277.08,277.14,277.16,277.15,277.12,277.07,277,276.92,276.83,276.73,276.64,276.54,276.45,276.38,276.31,276.27,276.24,276.24,276.26,276.3,276.34,276.4,276.46,276.52,276.58,276.65,276.72,276.78,276.85,276.92,276.99,277.06,277.13,277.2,277.27,277.34,277.4,277.47,277.52,277.57,277.6,277.59,277.56,277.49,277.39,277.27,277.14,277.02,276.91,276.81,276.72,276.64,276.58,276.53,276.5,276.51,276.54,276.61,276.72,276.86,277.04,277.24,277.47,277.73,278,278.31],
  wais: [284.46,284.49,284.51,284.54,284.56,284.56,284.56,284.55,284.52,284.5,284.47,284.46,284.46,284.47,284.49,284.52,284.54,284.55,284.55,284.53,284.5,284.45,284.38,284.3,284.21,284.1,283.98,283.87,283.76,283.65,283.56,283.45,283.35,283.22,283.09,282.97,282.84,282.73,282.63,282.55,282.49,282.44,282.42,282.4,282.39,282.39,282.38,282.37,282.38,282.4,282.44,282.5,282.58,282.66,282.75,282.83,282.89,282.93,282.96,282.98,283,283.01,283.04,283.08,283.14,283.22,283.32,283.45,283.61,283.79,283.99,284.19,284.37,284.55,284.7,284.84,284.97,285.07,285.16,285.24,285.29,285.33,285.36,285.37,285.37,285.37,285.36,285.36,285.34,285.32,285.3,285.26,285.24,285.22,285.21,285.23,285.27,285.32,285.39,285.45,285.51,285.56,285.6,285.62,285.63,285.61,285.57,285.49,285.38,285.24,285.04,284.81,284.55,284.27,283.97,283.66,283.34,283.02,282.71,282.39,282.08,281.8,281.55,281.33,281.14,280.97,280.84,280.72,280.62,280.54,280.46,280.38,280.32,280.29,280.28,280.29,280.32,280.35,280.36,280.35,280.32,280.27,280.2,280.11,280.03,279.96,279.9,279.86,279.82,279.78,279.72,279.65,279.56,279.46,279.34,279.22,279.1,279,278.92,278.87,278.84,278.84,278.85,278.87,278.89,278.91,278.92,278.94,278.95,278.97,279,279.03,279.06,279.11,279.16,279.22,279.29,279.38,279.48,279.59,279.72,279.86,280.01,280.15,280.28,280.38,280.43,280.44,280.42,280.38,280.34,280.32,280.31,280.31,280.33,280.36,280.39,280.43,280.49,280.55,280.61,280.68,280.75,280.82,280.88,280.95,281.02,281.1,281.2,281.32,281.47,281.63,281.8,281.98,282.17,282.35],
  sky: [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,280.2,280.36,280.53,280.69,280.86,281.02,281.18,281.35,281.51,281.68,281.84,282.01,282.18,282.34,282.51,282.68,282.85,283.02,283.18,283.35,283.53,283.7,283.87,284.04,284.22,284.39,284.55,284.7,284.83,284.91,284.97,284.98,284.96,284.91,284.83,284.73,284.62,284.51,284.44,284.39,284.37,284.36,284.34,284.3,284.24,284.15,284.07,283.99,283.95,283.96,283.99,284.06,284.13,284.2,284.27,284.31,284.32,284.28,284.19,284.03,283.81,283.53,283.22,282.88,282.52,282.17,281.83,281.52,281.25,281.01,280.8,280.61,280.42,280.21,279.99,279.76,279.55,279.34,279.13,278.92,278.72,278.53,278.38,278.26,278.2,278.19,278.22,278.28,278.35,278.39,278.39,278.35,278.28,278.18,278.09,278.02,277.96,277.9,277.83,277.74,277.65,277.55,277.45,277.35,277.26,277.18,277.12,277.08,277.06,277.07,277.11,277.17,277.25,277.35,277.47,277.6,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],
};
/** Skytrain measurements [gas age, ppm]; 1-sigma error 1.0 ppm. */
export const SKYTRAIN = [[1688,277.7],[1680,276.8],[1673,276],[1664,276.3],[1656,277.3],[1647,278.6],[1643,275.4],[1640,277.1],[1635,279.7],[1630,279.3],[1626,276.1],[1620,276.4],[1616,278],[1613,278.2],[1610,279.4],[1605,278.4],[1602,279.2],[1593,279.4],[1598,281.9],[1588,279.9],[1582,281.9],[1572,284.5],[1568,284.1],[1559,283.5],[1550,281.6],[1540,285.5],[1530,282],[1521,285.2],[1511,285],[1502,283.1],[1454,279.6]];
/** Modelled spread of gas ages in one layer: share of the air in 2-year bins centred on 0, 2, 4 ... years. */
export const FILTERS = {
  wais: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1e-05,1e-05,3e-05,8e-05,0.00017,0.00038,0.00081,0.00169,0.00338,0.00646,0.01166,0.01963,0.03037,0.04271,0.05453,0.06378,0.06939,0.07128,0.07009,0.06667,0.06184,0.05629,0.05051,0.04482,0.03943,0.03444,0.02992,0.02586,0.02225,0.01907,0.01628,0.01385,0.01174,0.00992,0.00835,0.00702,0.00588,0.00492,0.00411,0.00342,0.00285,0.00237,0.00196,0.00163,0.00135,0.00111,0.00092,0.00076,0.00063,0.00052,0.00042,0.00035,0.00029,0.00024],
  sky: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1e-05,3e-05,8e-05,0.00019,0.00043,0.00089,0.00168,0.00294,0.00483,0.00749,0.011,0.01541,0.02066,0.02664,0.03311,0.03979,0.04633,0.05237,0.05757,0.06159,0.06363,0.06268,0.05936,0.05469,0.04939,0.04394,0.03863,0.03364,0.02907,0.02496,0.02132,0.01814,0.01539,0.01304,0.01103,0.00934,0.00792,0.00672,0.00573,0.0049,0.00421,0.00364,0.00316,0.00276,0.00243,0.00215,0.00192,0.00172,0.00155,0.0014,0.00128,0.00117,0.00107,0.00098,0.00091,0.00084,0.00078,0.00072,0.00067,0.00063,0.00059,0.00055,0.00051,0.00048,0.00045,0.00042,0.00039,0.00037,0.00034,0.00032,0.0003,0.00028,0.00027,0.00025,0.00023,0.00022,0.00021],
};
