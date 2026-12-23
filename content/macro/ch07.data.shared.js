// Data for MACRO 7.1 and 7.2. Every table names its source, unit and period.

/** Nakamura & Steinsson 2008, Quarterly Journal of Economics 123, Table II (small cited table; facts only). US consumer prices without housing, 1998–2005.
 *  [group (our wording), weight in % of consumer spending, median % of regular prices changing per month (temporary sales left out), the same with sales]. Identical items only. */
export const GROUPS = [
  ["processed food", 8.2, 10.5, 25.9],
  ["unprocessed food", 5.9, 25.0, 37.3],
  ["household furnishing", 5.0, 6.0, 19.4],
  ["clothing", 6.5, 3.6, 31.0],
  ["vehicles and parts", 8.3, 31.3, 31.3],
  ["recreation goods", 3.6, 6.0, 11.9],
  ["other goods", 5.4, 15.0, 15.5],
  ["utilities", 5.3, 38.1, 38.1],
  ["vehicle fuel", 5.1, 87.6, 87.6],
  ["travel", 5.5, 41.7, 42.8],
  ["services without travel", 38.5, 6.1, 6.6],
];
/** Durations in months printed in the same table: [regular prices, with sales]. Used only to test our formula. */
export const PRINTED = [[9.0, 3.3], [3.5, 2.1], [16.1, 4.6], [27.3, 2.7], [2.7, 2.7], [16.3, 7.9], [6.1, 5.9], [2.1, 2.1], [0.5, 0.5], [1.9, 1.8], [15.8, 14.6]];

/** The same paper, Table I, 1998–2005: % of prices changing per month. Key: middle product or average, sales counted, replaced products counted. */
export const MEASURES = [
  { kind: 'median', sales: false, swaps: false, f: 8.7 }, { kind: 'median', sales: false, swaps: true, f: 10.9 }, { kind: 'median', sales: true, swaps: false, f: 19.4 }, { kind: 'median', sales: true, swaps: true, f: 20.5 },
  { kind: 'mean', sales: false, swaps: false, f: 21.1 }, { kind: 'mean', sales: false, swaps: true, f: 22.8 }, { kind: 'mean', sales: true, swaps: false, f: 26.5 }, { kind: 'mean', sales: true, swaps: true, f: 27.7 },
];
/** Averages for comparable products: Gautier et al. 2022, ECB Working Paper 2669 (11 euro countries, mostly 2010–2019, energy left out). [place, with sales, without sales]. */
export const COMPARE = [['euro area', 12.3, 8.5], ['United States', 19.3, 10]];

/** Bils & Klenow, conference version 2002, Table 1 (small cited excerpt): % of prices changing per month, US consumer prices, 1995–97, sales and replaced products counted. */
export const PRODUCTS = [["coin-operated laundry", 1.3], ["newspapers", 2.1], ["men’s haircuts", 2.4], ["women’s hairdressing", 2.7], ["taxi fares", 5.2], ["magazines", 5.5], ["doctors’ services", 5.7], ["fresh whole milk", 34.4], ["regular petrol", 65.6], ["tomatoes", 71.0]];

/** National Resources Committee 1939, Consumer Expenditures in the United States: Estimates for 1935–36, Table 1 (US government report).
 *  [number of families of two or more, average income, average consumption] in dollars of the year, for 15 income levels. */
export const FAMILIES_1935 = [[4178284, 312, 466], [3799215, 627, 707], [4277048, 874, 914], [3882444, 1120, 1127], [2865472, 1364, 1316], [2343358, 1612, 1512], [1897037, 1829, 1684], [2464860, 2221, 1968], [1314199, 2715, 2302], [1181987, 3394, 2729], [402595, 4391, 3276], [510010, 6874, 4454], [131821, 11353, 6097], [58487, 17331, 9134], [93483, 41871, 14822]];

/** US Bureau of Labor Statistics, Consumer Expenditure Surveys 2023, Table 1101. Households in fifths by income before taxes: [income after taxes, spending] in dollars. */
export const FAMILIES_2023 = [[16171, 33776], [40621, 48923], [66606, 65487], [104559, 87922], [211042, 150093]];

/** Kuznets, averages of five years, United States, billions of 1929 dollars: [first year, last year, net national product, flow of goods to consumers].
 *  From Historical Statistics of the United States (US Bureau of the Census, 1975), p. 231, series F 98–100; the book marks its source (Kuznets 1961) as copyright: small cited table. */
export const KUZNETS = [[1869, 1873, 8.3, 7.0], [1872, 1876, 10.1, 8.5], [1877, 1881, 14.6, 12.4], [1882, 1886, 18.7, 16.2], [1887, 1891, 21.3, 18.1], [1892, 1896, 24.9, 20.9], [1897, 1901, 31.4, 26.7], [1902, 1906, 40.2, 34.3], [1907, 1911, 46.6, 40.9], [1912, 1916, 52.6, 46.6], [1917, 1921, 59.0, 52.4], [1922, 1926, 74.6, 66.4], [1927, 1931, 82.6, 76.0]];

/** US Bureau of Economic Analysis, series A067RX1A020NBEA (real disposable personal income) and PCECCA (real personal consumption expenditures), read through FRED on 23 December 2026.
 *  Billions of chained dollars a year; rows are years from 1929 to 2025: [income, consumption]. */
export const YEARS = [
  [950.9, 880.6], [890.8, 833.5], [860.6, 807.4], [748, 735.1], [726.4, 718.9], [796.2, 770.3], [873.2, 817], [983.2, 900.2],
  [1016.5, 933.5], [960.7, 918.5], [1041.1, 969.9], [1112.2, 1020.1], [1287.5, 1092.2], [1459.7, 1066.3], [1529.9, 1096.1], [1577.6, 1127.2],
  [1559.7, 1196.9], [1542, 1344.9], [1479.3, 1370.6], [1557.2, 1401.6], [1569.9, 1440.6], [1714.9, 1533.1], [1772.6, 1557.1], [1834.3, 1606.2],
  [1922.7, 1682.4], [1950.2, 1717.6], [2080, 1844.3], [2179.5, 1898.2], [2236, 1945.2], [2259.4, 1962.1], [2358.2, 2074], [2419.8, 2130.9],
  [2504.9, 2174.7], [2626.7, 2282.2], [2725.8, 2376.3], [2919.3, 2517.8], [3100.7, 2677.5], [3265.8, 2829.3], [3408.9, 2913.9], [3563.7, 3081.8],
  [3685, 3196.7], [3855, 3272], [4033.4, 3396.9], [4227.6, 3605], [4490.5, 3783.4], [4439.8, 3751.7], [4548.7, 3836.7], [4694, 4050.6],
  [4842.7, 4221.8], [5062.8, 4406.5], [5161.1, 4511.3], [5201.8, 4497.2], [5322.2, 4559.6], [5438.1, 4626.3], [5632.1, 4888.2], [6009.2, 5145.4],
  [6194.3, 5411.8], [6430, 5635.2], [6547.5, 5826.1], [6878.8, 6069.4], [7078.6, 6246.4], [7224.8, 6372.2], [7286.3, 6383.7], [7575.9, 6618.6],
  [7698.6, 6849.2], [7908.6, 7114.5], [8169.2, 7324.5], [8423.3, 7578.6], [8723.8, 7864], [9238, 8281.7], [9536.9, 8727.3], [10003.7, 9166.9],
  [10297.3, 9393.9], [10614.4, 9632.8], [10884.3, 9937.6], [11233.2, 10312.2], [11364.9, 10677.4], [11777.6, 10986.8], [12054.1, 11253.9], [12244.3, 11270.7],
  [12273, 11123.6], [12505.3, 11335.6], [12775.2, 11528.5], [13125.7, 11686.1], [12937.1, 11889.9], [13383.7, 12226.4], [13908.5, 12638.8], [14172, 12949],
  [14613.9, 13290.6], [15144, 13654.9], [15616.5, 13948.1], [16608.4, 13596.9], [17269.7, 14798.4], [16301, 15228.5], [17267.7, 15578.3], [17827.2, 16029.6],
  [18118.4, 16450.6],
];
