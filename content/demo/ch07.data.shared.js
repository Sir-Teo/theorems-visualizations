// DEMO 7.1, 7.2, 7.11. Small summaries only, made for this page from the sources named beside them.

/** England, means of ten years beginning in the year named (the last row: 1861–1869 for wages, 1861–1870 for the rest).
 *  [first year, population in thousands, real wage index, deaths per 1,000 in England AND Wales].
 *  Population and wage: Bank of England, A millennium of macroeconomic data for the UK, version 3.1 (sheets A18 and A48; population after Wrigley and others 1997 and the censuses, wage after Gregory Clark).
 *  Deaths: Our World in Data after Wrigley and Schofield 1981, Mitchell 2010 and ONS; two values for each decade before 1861. */
export const ENGLAND = [
  [1541, 2918, 0.2924, 30.32], [1551, 3117, 0.255, 29.66], [1561, 3167, 0.2888, 28.84], [1571, 3443, 0.2701, 23.45], [1581, 3796, 0.247, 23.37],
  [1591, 4015, 0.2071, 25.91], [1601, 4300, 0.2152, 23.71], [1611, 4564, 0.2001, 26.06], [1621, 4847, 0.2021, 25.81], [1631, 5127, 0.1925, 25.31],
  [1641, 5254, 0.1941, 26.52], [1651, 5341, 0.2225, 26.67], [1661, 5202, 0.2286, 28.67], [1671, 5179, 0.2191, 28.31], [1681, 5002, 0.2376, 33.42],
  [1691, 5136, 0.2021, 28.82], [1701, 5278, 0.2297, 26.98], [1711, 5419, 0.2222, 26.8], [1721, 5534, 0.2199, 31.48], [1731, 5560, 0.2548, 31.36],
  [1741, 5764, 0.2553, 29.29], [1751, 6105, 0.2395, 26.03], [1761, 6427, 0.2354, 28.38], [1771, 6886, 0.2345, 26.54], [1781, 7435, 0.2437, 27.93],
  [1791, 8225, 0.2466, 26.44], [1801, 9173, 0.2502, 25.89], [1811, 10550, 0.2741, 25.55], [1821, 12278, 0.315, 23.76], [1831, 14004, 0.3501, 22.16],
  [1841, 15753, 0.3861, 22.6], [1851, 17721, 0.4118, 22.6], [1861, 19948, 0.4505, 22.53],
].map(([year, people, wage, deaths]) => ({ year, people, wage, deaths }));

/** United States census counts, millions (the totals already used in demo-1.10). */
export const US = [[1790, 3.929], [1800, 5.308], [1810, 7.24], [1820, 9.638], [1830, 12.866], [1840, 17.069], [1850, 23.192], [1860, 31.443], [1870, 38.558], [1880, 50.189], [1890, 62.98], [1900, 75.995]];

/** World: [year, people in billions, food supply in kcal per person and day]. Food: FAO, FAOSTAT Food Balances, licence CC BY 4.0 (https://www.fao.org/contact-us/terms/db-terms-of-use/en/), older and newer method joined by Our World in Data (CC BY 4.0). People: Our World in Data; 2024 from UN WPP 2024. */
export const WORLD = [[1961, 3.065, 2184], [1970, 3.695, 2358], [1980, 4.448, 2456], [1990, 5.328, 2579], [2000, 6.172, 2660], [2010, 7.022, 2799], [2024, 8.16, 3013]];
