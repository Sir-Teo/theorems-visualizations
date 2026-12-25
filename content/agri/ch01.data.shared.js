// Data for chapter 1 of AGRI, lessons 1.1 to 1.4.
//
// CROPS: FAO, FAOSTAT, "Crops and livestock products" (updated 2025-12-31) and "Value of Agricultural Production" (updated 2026-05-11),
//   https://www.fao.org/faostat/en/#data/QCL and /QV, licence CC BY 4.0. Year 2024; areas World and Ethiopia. FAO does not endorse this page.
//   Each triple: [production in 1,000 tonnes, area harvested in 1,000 ha, gross production value in million current US$]; rounded here.
//   Part of the 2024 values are FAO estimates or imputed values. null = no figure in the file.
//   kcal, protein: per 100 g as purchased, FAO, Food Balance Sheets: A Handbook (2001), Annex I, https://www.fao.org/4/X9892E/X9892e05.htm
// CASSIDY: Cassidy, West, Gerber & Foley (2013), Environ. Res. Lett. 8, 034015, Tables 1 and 2, licence CC BY 3.0.
// HAMLETS: Harashina, Takeuchi, Tsunekawa & Arifin, Nitrogen flows ... West Java (author manuscript, University of Tokyo repository), Tables 4, 5, 10. Facts only.
// FARM_CLASSES: Lowder, Skoet & Singh (2014), FAO ESA Working Paper 14-02, Annex 6 (92 countries). Facts only, with a repair of ours:
//   the printed sums from 1 ha upwards leave out Laos, Myanmar, the Philippines, Samoa and Thailand, whose land is counted; added here from the country rows.
//   The last two printed classes (500 to 1,000 ha and more) are joined, because the land printed for the first of them is impossible.
export const CROPS = {
  cane: { name: 'sugar cane', item: 'Sugar cane', kcal: 30, protein: 0.2, world: [1939782, 26743.9, 96036.7], ethiopia: [997, 23.4, 56.8] },
  maize: { name: 'maize', item: 'Maize (corn)', kcal: 356, protein: 9.5, world: [1218206, 209954.4, 269572.3], ethiopia: [11701, 3397.9, 1184.0] },
  rice: { name: 'rice (paddy)', item: 'Rice', kcal: 280, protein: 6, world: [820223, 172414.4, 361748.6], ethiopia: [283, 94.4, 30.2] },
  wheat: { name: 'wheat', item: 'Wheat', kcal: 334, protein: 12.2, world: [798482, 219518.8, 208523.3], ethiopia: [6185, 2130.0, 859.9] },
  palm: { name: 'oil palm fruit', item: 'Oil palm fruit', kcal: 158, protein: 0.3, world: [418697, 29024.0, 66517.4], ethiopia: null },
  soya: { name: 'soya beans', item: 'Soya beans', kcal: 335, protein: 38, world: [397672, 143175.4, 141770.1], ethiopia: [240, 90.0, 53.2] },
  potato: { name: 'potatoes', item: 'Potatoes', kcal: 67, protein: 1.6, world: [390429, 17075.8, 122210.3], ethiopia: [4089, 332.1, 324.0] },
  cassava: { name: 'cassava', item: 'Cassava, fresh', kcal: 109, protein: 0.9, world: [341906, 33565.5, 52005.4], ethiopia: null },
  beet: { name: 'sugar beet', item: 'Sugar beet', kcal: 70, protein: 1.3, world: [293625, 4654.1, 14967.0], ethiopia: null },
  tomato: { name: 'tomatoes', item: 'Tomatoes', kcal: 17, protein: 0.8, world: [188498, 5120.9, 136243.0], ethiopia: [104, 12.9, 14.4] },
  barley: { name: 'barley', item: 'Barley', kcal: 332, protein: 11, world: [141997, 44045.9, 27220.6], ethiopia: [2517, 1069.0, 332.6] },
  banana: { name: 'bananas', item: 'Bananas', kcal: 60, protein: 0.7, world: [139414, 5881.7, 51907.9], ethiopia: [1190, 90.9, 113.4] },
  onion: { name: 'onions', item: 'Onions and shallots, dry (excluding dehydrated)', kcal: 31, protein: 1.1, world: [108260, 5719.7, 47873.5], ethiopia: [300, 35.0, 47.0] },
  melon: { name: 'watermelons', item: 'Watermelons', kcal: 17, protein: 0.3, world: [104959, 3053.2, 53274.4], ethiopia: null },
  apple: { name: 'apples', item: 'Apples', kcal: 48, protein: 0.1, world: [97880, 4685.3, 111578.9], ethiopia: null },
  yam: { name: 'yams', item: 'Yams', kcal: 101, protein: 1.3, world: [92443, 10941.6, 17210.2], ethiopia: [45, 5.1, 2.3] },
  sweet: { name: 'sweet potatoes', item: 'Sweet potatoes', kcal: 92, protein: 0.7, world: [90930, 7215.0, 89453.4], ethiopia: [1185, 41.7, 84.6] },
  rape: { name: 'rapeseed', item: 'Rape or colza seed', kcal: 494, protein: 19.6, world: [87851, 42863.2, 47500.4], ethiopia: [22, 13.0, 5.2] },
  cucumber: { name: 'cucumbers', item: 'Cucumbers and gherkins', kcal: 13, protein: 0.5, world: [87844, 2286.1, 77498.3], ethiopia: [2, 0.1, 0.4] },
  grape: { name: 'grapes', item: 'Grapes', kcal: 53, protein: 0.5, world: [75905, 6725.9, 97300.9], ethiopia: [5, 2.4, 0.5] },
  cabbage: { name: 'cabbages', item: 'Cabbages', kcal: 19, protein: 1, world: [75484, 2468.9, 36573.0], ethiopia: [1222, 124.9, 99.1] },
  sorghum: { name: 'sorghum', item: 'Sorghum', kcal: 343, protein: 10.1, world: [64265, 44258.3, 12212.4], ethiopia: [4100, 1650.0, 559.6] },
  groundnut: { name: 'groundnuts', item: 'Groundnuts, excluding shelled', kcal: 414, protein: 18.7, world: [57563, 31160.2, 64114.7], ethiopia: [122, 85.0, 56.7] },
  sunflower: { name: 'sunflower seed', item: 'Sunflower seed', kcal: 308, protein: 12.3, world: [52217, 28728.5, 19666.4], ethiopia: [7, 5.8, 1.6] },
  millet: { name: 'millet', item: 'Millet', kcal: 340, protein: 9.7, world: [30853, 30664.9, 8678.5], ethiopia: [1125, 455.0, 133.2] },
  bean: { name: 'dry beans', item: 'Beans, dry', kcal: 341, protein: 22.1, world: [30277, 33700.8, 19678.9], ethiopia: [605, 354.1, 154.3] },
  taro: { name: 'taro', item: 'Taro', kcal: 86, protein: 1.5, world: [18208, 2434.4, 3478.1], ethiopia: [1792, 72.4, null] },
  chickpea: { name: 'chickpeas', item: 'Chick peas, dry', kcal: 358, protein: 20.1, world: [16880, 14123.2, 11955.0], ethiopia: [444, 207.4, 150.7] },
  broad: { name: 'broad beans', item: 'Broad beans and horse beans, dry', kcal: 343, protein: 23.4, world: [6259, 2775.6, 1883.4], ethiopia: [1156, 491.9, 276.0] },
  other: { name: 'other cereals', item: 'Cereals n.e.c.', kcal: 340, protein: 8, world: [8019, 4745.3, 1361.5], ethiopia: [5798, 3245.2, 749.1] },};
// Shares of crop calories (%), then people fed per hectare from produced and from delivered calories.
export const CASSIDY = {
  india: { name: 'India', food: 89, feed: 6, other: 5, produced: 6.5, delivered: 5.9 },
  china: { name: 'China', food: 58, feed: 33, other: 9, produced: 13.5, delivered: 8.4 },
  usa: { name: 'United States', food: 27, feed: 67, other: 6, produced: 16.1, delivered: 5.4 },
  brazil: { name: 'Brazil', food: 45, feed: 41, other: 14, produced: 10.6, delivered: 5.2 },
  world: { name: 'World', food: 55, feed: 36, other: 9, produced: 10.1, delivered: 6 },
};
// Food calories that come back per 100 feed calories.
export const ANIMALS = { mix: { name: 'world mix', eff: 12 }, milk: { name: 'milk', eff: 40 }, eggs: { name: 'eggs', eff: 22 }, chicken: { name: 'chicken', eff: 12 }, pork: { name: 'pork', eff: 10 }, beef: { name: 'beef', eff: 3 } };
// kg of nitrogen per year moved by people: [inflow, outflow, printed balance]. m2: land of the sampled households. saved: kg N per ha and year.
export const HAMLETS = {
  galudra: { name: 'Galudra', height: 1200, m2: 198519, rows: { 'home gardens': [226, 27, 200], 'forest gardens': [0, 107, -107], 'upland fields': [5244, 888, 4357], livestock: [54, 37, 17], people: [837, 0, 837] }, perHa: [320, 53, 267], saved: { none: 0, mud: 8, waste: 38, both: 49 } },
  mangunkerta: { name: 'Mangunkerta', height: 950, m2: 44962, rows: { 'home gardens': [63, 4, 59], 'mixed gardens': [48, 41, 6], 'forest gardens': [0, 38, -38], 'upland fields': [101, 9, 92], 'paddy fields': [222, 42, 179], livestock: [111, 73, 38], people: [740, 0, 740] }, perHa: [286, 46, 239], saved: { none: 0, mud: 29, waste: 96, both: 96 } },
  selajambe: { name: 'Selajambe', height: 300, m2: 107918, rows: { 'home gardens': [0, 4, -4], 'mixed gardens': [0, 74, -74], 'forest gardens': [0, 59, -59], 'paddy fields': [2311, 1983, 328], livestock: [238, 23, 214], people: [528, 0, 528] }, perHa: [285, 199, 87], saved: { none: 0, mud: 15, waste: 57, both: 71 } },
};
// Upper limit of the class (ha), holdings, land (ha).
export const FARM_CLASSES = [
  [1, 131845211, 52599504], [2, 43377552, 61250253], [5, 38043009, 116063479], [10, 12147381, 85876017], [20, 5661029, 80790138],
  [50, 3725385, 123618197], [100, 1533428, 136099038], [200, 882183, 146130678], [500, 514381, 160124685], [Infinity, 345544, 677447666],
];
