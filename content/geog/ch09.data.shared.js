// Data for GEOG 9.1 and 9.11.
// Density: residents per km² of land in 20 rings, each 2 km wide, around seven centres. Computed from the US Census Bureau,
// 2010 Gazetteer, census tracts (https://www2.census.gov/geo/docs/maps-data/data/gazetteer/Gaz_tracts_national.zip); each tract is counted whole in the ring
// that holds its internal point. The centres are points in each downtown, such as a city hall or a central crossing, chosen by us (degrees north, degrees east):
// Chicago 41.8820, -87.6278; New York 40.7128, -74.0060; Los Angeles 34.0522, -118.2437; Boston 42.3555, -71.0605; Philadelphia 39.9526, -75.1652;
// Houston 29.7604, -95.3698; Atlanta 33.7537, -84.3863. Distances are great-circle distances on a sphere of radius 6371 km.
export const DENSITY = {
  'Chicago': [9560.7, 6519.8, 5443.7, 5995, 6386, 5870.1, 6081.5, 3939.7, 2821.6, 2399.7, 2196.1, 1456.3, 1307.3, 1151, 960.3, 1306, 1292.3, 903, 1161.1, 1116],
  'New York': [22853.9, 17689.5, 15350.2, 12030.2, 12248.8, 10412.6, 7503.3, 7431.6, 6790.4, 5152.3, 4463, 3463, 2953.8, 2182.8, 1630.6, 1599.5, 1598.1, 1184.3, 1015.2, 915],
  'Los Angeles': [6823.7, 5366, 7236.8, 4969.6, 5387, 3894.5, 3489, 3231.3, 3119.3, 2657.7, 2417.8, 2628.2, 1379.3, 1725.4, 3020, 2701.5, 919.9, 1612, 1887.4, 1538.2],
  'Boston': [7689.6, 7635.3, 5747.4, 4501.2, 3501.9, 2048.9, 1856.1, 1377.2, 1145.2, 749.4, 715.7, 606.4, 670.7, 517.3, 508.3, 475, 453.4, 354.5, 395.6, 551.9],
  'Philadelphia': [9442.8, 7911.5, 4428.4, 3353.3, 3151.4, 2485.1, 2320.4, 1466.2, 1083.1, 1005.2, 976.8, 882, 696.8, 664.7, 535.7, 484.2, 556.8, 454.2, 547, 276.3],
  'Houston': [2469.3, 2348, 1960.4, 1691.9, 1562.3, 1898.4, 1301.8, 1490.1, 1473.2, 1299.7, 1516.5, 851, 965.8, 904.4, 840.5, 886.7, 596.6, 632.9, 634.7, 652.7],
  'Atlanta': [2798.5, 2320.9, 1377.9, 1278.8, 1049.9, 867.1, 928.1, 821.9, 965.4, 757.6, 930.1, 862.2, 869.8, 509.8, 469.2, 744.2, 516.9, 506.9, 590.3, 328.4],
};
// J. H. von Thünen, Der isolierte Staat, text of the second edition (1842), public domain.
// Rent of ley farming at 8 grains: [miles, taler per 100,000 square rods] (section 5b).
export const RENT_1842 = [[1, 1066], [5, 892], [10, 685], [15, 488], [20, 301], [25, 124], [28.6, 0]];
// Outer limit of grain farming by yield in grains, in miles; and the end of ley farming where he states it (sections 14, 23).
export const EDGE_1842 = { 10: 34.7, 9: 33.3, 8: 31.5, 7: 28.6, 6: 23.6, 5: 13.3 }, LEY_1842 = { 10: 29.9, 8: 24.7 };
// Tax per Scheffel, tilled area and revenue for a yield of 10 grains (notes to plate III).
export const TAX_1842 = [[0, 1000, 0], [0.15, 844, 126.6], [0.3, 687, 206.1], [0.45, 525, 236.25], [0.6, 367, 220.2], [0.75, 217, 162.75]];
