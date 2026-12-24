// Vienna U-Bahn, stations and track sections. Data source: Wiener Linien / Stadt Wien, data.wien.gv.at (Datenquelle: Stadt Wien - data.wien.gv.at).
// Licence: Creative Commons Attribution 4.0 (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/ . Files wienerlinien-ogd-fahrwegverlaeufe.csv and wienerlinien-ogd-haltepunkte.csv, state of 23 December 2026.
// CHANGED by us: one direction of the main pattern of each line, stations of the same name merged, one platform's position for each station, only the connections kept.
// The source gives no position for Lina-Loos-Platz (zeros): here it is the midpoint of its two neighbours.
/** [name, km east of 16.37° E, km north of 48.205° N], in the order of the lines U1, U2, U3, U4, U6. */
export const STATIONS = [
  ["Oberlaa", 2.25, -6.98], ["Neulaa", 1.2, -6.58], ["Alaudagasse", 0.92, -5.71], ["Altes Landgut", 1.02, -4.8],
  ["Troststraße", 0.79, -4.06], ["Reumannplatz", 0.58, -3.28], ["Keplerplatz", 0.44, -2.8], ["Südtiroler Platz", 0.25, -1.93],
  ["Taubstummengasse", 0.03, -1.25], ["Karlsplatz", -0.08, -0.42], ["Stephansplatz", 0.12, 0.34], ["Schwedenplatz", 0.6, 0.77],
  ["Nestroyplatz", 1.15, 1.14], ["Praterstern", 1.61, 1.56], ["Vorgartenstraße", 2.31, 2.08], ["Donauinsel", 3.07, 2.69],
  ["Kaisermühlen-VIC", 3.44, 3.09], ["Alte Donau", 4.05, 3.69], ["Kagran", 4.69, 4.25], ["Kagraner Platz", 5.45, 5.05],
  ["Rennbahnweg", 5.91, 5.84], ["Aderklaaer Straße", 6.06, 6.49], ["Großfeldsiedlung", 5.78, 7.34], ["Leopoldau", 6.07, 8.06],
  ["Seestadt", 10.28, 2.35], ["Aspern Nord", 10.0, 3.3], ["Hausfeldstraße", 8.58, 3.17], ["Lina-Loos-Platz", 8.18, 2.57],
  ["Aspernstraße", 7.78, 1.96], ["Donauspital", 7.1, 1.62], ["Hardeggasse", 6.47, 1.79], ["Stadlau", 5.86, 1.63],
  ["Donaustadtbrücke", 5.19, 0.75], ["Donaumarina", 4.54, 0.15], ["Stadion", 3.73, 0.65], ["Krieau", 3.25, 1.09],
  ["Messe", 2.6, 1.42], ["Taborstraße", 0.85, 1.58], ["Schottenring", 0.09, 1.35], ["Schottentor", -0.53, 1.12],
  ["Rathaus", -1.07, 0.64], ["Volkstheater", -0.92, 0.04], ["Museumsquartier", -0.67, -0.24], ["Ottakring", -4.35, 0.73],
  ["Kendlerstraße", -4.52, -0.05], ["Hütteldorfer Straße", -4.35, -0.58], ["Johnstraße", -3.71, -0.82], ["Schweglerstraße", -3.07, -0.82],
  ["Westbahnhof", -2.34, -1.02], ["Zieglergasse", -1.76, -0.88], ["Neubaugasse", -1.3, -0.65], ["Herrengasse", -0.36, 0.48],
  ["Stubentor", 0.69, 0.21], ["Landstraße", 1.16, 0.09], ["Rochusgasse", 1.6, -0.29], ["Kardinal-Nagl-Platz", 2.26, -0.87],
  ["Schlachthausgasse", 2.72, -1.17], ["Erdberg", 3.28, -1.52], ["Gasometer", 3.5, -2.24], ["Zippererstraße", 3.11, -2.75],
  ["Enkplatz", 3.32, -3.37], ["Simmering", 3.67, -3.84], ["Hütteldorf", -8.11, -0.9], ["Ober St. Veit", -6.97, -1.42],
  ["Unter St. Veit", -6.22, -1.55], ["Braunschweiggasse", -5.5, -1.74], ["Hietzing", -4.84, -1.94], ["Schönbrunn", -3.79, -2.11],
  ["Meidling, Hauptstraße", -3.13, -2.38], ["Längenfeldgasse", -2.59, -2.24], ["Margaretengürtel", -2.0, -1.84], ["Pilgramgasse", -1.16, -1.43],
  ["Kettenbrückengasse", -0.88, -0.93], ["Stadtpark", 0.72, -0.24], ["Roßauer Lände", -0.18, 1.93], ["Friedensbrücke", -0.42, 2.51],
  ["Spittelau", -0.85, 3.32], ["Heiligenstadt", -0.31, 4.84], ["Siebenhirten", -4.46, -8.3], ["Perfektastraße", -4.19, -7.57],
  ["Erlaaer Straße", -3.96, -6.97], ["Alterlaa", -3.94, -6.04], ["Am Schöpfwerk", -3.38, -4.89], ["Tscherttegasse", -3.15, -4.47],
  ["Bahnhof Meidling", -2.86, -3.5], ["Niederhofstraße", -2.88, -2.69], ["Gumpendorfer Straße", -2.4, -1.58], ["Burggasse - Stadthalle", -2.44, -0.19],
  ["Thaliastraße", -2.38, 0.3], ["Josefstädter Straße", -2.28, 0.74], ["Alser Straße", -2.08, 1.31], ["Michelbeuern - AKH", -1.9, 1.81],
  ["Währinger Straße - Volksoper", -1.52, 2.3], ["Nußdorfer Straße", -1.31, 2.92], ["Jägerstraße", -0.1, 3.36], ["Dresdner Straße", 0.75, 3.58],
  ["Handelskai", 1.17, 4.1], ["Neue Donau", 1.84, 4.6], ["Floridsdorf", 2.26, 5.69],
];
/** [station, station, line number]. */
export const SECTIONS = [[0,1,1],[1,2,1],[2,3,1],[3,4,1],[4,5,1],[5,6,1],[6,7,1],[7,8,1],[8,9,1],[9,10,1],[10,11,1],[11,12,1],[12,13,1],[13,14,1],[14,15,1],[15,16,1],[16,17,1],[17,18,1],[18,19,1],[19,20,1],[20,21,1],[21,22,1],[22,23,1],[24,25,2],[25,26,2],[26,27,2],[27,28,2],[28,29,2],[29,30,2],[30,31,2],[31,32,2],[32,33,2],[33,34,2],[34,35,2],[35,36,2],[36,13,2],[13,37,2],[37,38,2],[38,39,2],[39,40,2],[40,41,2],[41,42,2],[42,9,2],[43,44,3],[44,45,3],[45,46,3],[46,47,3],[47,48,3],[48,49,3],[49,50,3],[50,41,3],[41,51,3],[51,10,3],[10,52,3],[52,53,3],[53,54,3],[54,55,3],[55,56,3],[56,57,3],[57,58,3],[58,59,3],[59,60,3],[60,61,3],[62,63,4],[63,64,4],[64,65,4],[65,66,4],[66,67,4],[67,68,4],[68,69,4],[69,70,4],[70,71,4],[71,72,4],[72,9,4],[9,73,4],[73,53,4],[53,11,4],[11,38,4],[38,74,4],[74,75,4],[75,76,4],[76,77,4],[78,79,6],[79,80,6],[80,81,6],[81,82,6],[82,83,6],[83,84,6],[84,85,6],[85,69,6],[69,86,6],[86,48,6],[48,87,6],[87,88,6],[88,89,6],[89,90,6],[90,91,6],[91,92,6],[92,93,6],[93,76,6],[76,94,6],[94,95,6],[95,96,6],[96,97,6],[97,98,6]];
