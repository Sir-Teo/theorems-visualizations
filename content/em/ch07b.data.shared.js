// Data for EM 7.5.
// HALL_1879: E. H. Hall, On a New Action of the Magnet on Electric Currents, American Journal of Mathematics 2 (1879), table on p. 291, typed from the page image
// (https://archive.org/download/jstor-2369245/2369245.pdf). Public domain. Each row: C, current through the gold leaf (unit not printed); M, field in units of H, the horizontal
// field of the Earth, "= .19 approximately" (gauss); c, current through the galvanometer in 1e-9 (unit not printed); the printed quotient C × M / c in 1e9.
export const HALL_1879 = [[0.0616, 11420, 2.32, 303], [0.0249, 11240, 0.85, 329], [0.0389, 11060, 1.35, 319], [0.0598, 7670, 1.47, 312], [0.0595, 5700, 1.04, 326]];

// ICT_1929: A. W. Smith and L. L. Campbell in International Critical Tables VI (1929), p. 416, Table 1, Hall effect of elementary substances, all 84 rows, typed from the page image
// (https://archive.org/download/internationalcri0006nati_m5p7/page/leaf432_w1500.jpg) and changed to SI: 1 unit of the table (1e-9 V cm / (A gauss)) = 1e-7 m³/C.
// Published 1929 in the USA; in the US public domain by date since 2025 (our inference, for the United States only; the archive states no licence). Measured numbers only, retyped; no image is shipped.
// Each row: element, temperature in °C (null: the table says "room temperature"), lowest and highest field in tesla (null: "not stated by observer"), Hall coefficient in 1e-11 m³/C,
// number of the source in the table, remark of the table.
const T = (rows) => rows.trim().split('\n').map((r) => { const [el, t, h, A, n, lit, note] = r.split('|'), f = h === '*' ? [null, null] : h.split('-').map((x) => Number(x) / 10); return { el, t: t === 'r' ? null : Number(t), from: f[0], to: f[1] ?? f[0], R: Number((Number(A) * 10 ** (4 - Number(n))).toPrecision(6)), lit: Number(lit), note: note ?? '' }; });
export const ICT_1929 = T(`
Ag|r|9-12|-8.32|4|20
Ag|r|*|-8.38|4|74
Ag|20|5-11|-8.97|4|80
Ag|17|10|-7.95|4|7
Al|r|9|-3.85|4|20
Al|14|21|-3.96|4|74
Al|18|*|-3.90|4|3
As|20|4-8|4.52|2|46
Au|25|9.3|-7.04|4|34
Au|r|9.0|-7.11|4|20
Au|18|*|-7.04|4|3
Au|17|12|-7.24|4|7
Bi|20|1.13|-10.1|0|20
Bi|18|10.6|-4.82|0|79
Bi|14.5|0.89|-5.78|0|73
C|r|4-11|-1.73|1|20
C|90|10.3|-1.6|1|79
C|17|11.8|7.4|1|57|graphite
Cd|r|9-12|5.5|4|20
Cd|r|*|8.8|4|74
Cd|18|*|5.89|4|3
Cd|17|12.0|5.5|4|57
Ce|24|17.5|1.92|3|68
Co|r|*|2.45|3|74
Co|24|4.4|1.61|3|79|electrolytic
Co|25|9.3|3.72|3|34
Cu|16|8-22|-5.47|4|74
Cu|r|12.0|-5.19|4|20
Cu|20|*|-5.4|4|79
Cu|20|5-11|-4.28|4|80
Cu|18|*|-5.28|4|3
Cu|17|10|-4.92|4|7
Fe|13|8-15|9.08|3|74
Fe|12.9|5.3|7.94|3|35
Fe|18|6.3|10.8|3|79
Fe|22|17.0|11.0|3|64
Fe|18|*|11.2|3|3
Fe|r|2.5|17.5|3|20|steel
Fe|r|5-11|13.4|3|80|steel
In|24|17.5|-0.73|4|68
Ir|20|5-11|4.02|4|80
Ir|20|5-11|3.64|4|80
Li|24|17.5|-1.70|3|68
Mg|r|7.4|-9.4|4|20
Mn|r|*|-9.3|4|81
Mo|24|17.5|1.26|3|68
Na|r|8.7|-2.5|3|20
Ni|37.5|9.3|-5.10|3|34
Ni|14|2.0|-8.46|3|74
Ni|18|6.3|-12.5|3|79
Ni|18|10.6|-4.69|3|79|electrolytic
Ni|18|*|-4.70|3|3
Pb|20|11-16|0.9|4|20
Pb|-269|11.3|1.8|4|57
Pd|25|9.3|-8.44|4|34
Pd|20|5-11|-6.91|4|80
Pd|20|6-13|-11.5|4|20
Pd|20|5-11|-11.1|4|80
Pd|17|9.8|-6.80|4|7
Pt|20|12.0|-2.4|4|20
Pt|20|5-11|-1.27|4|80
Pt|18|*|-2.02|4|3
Sb|20|4-16|1.92|1|20
Sb|21.5|1.8|2.19|1|5
Sb|18|*|2.19|1|79
Sb|18|*|1.25|1|3
Si|23|20|41.0|0|64
Si|50|9|23.0|0|13
Si|18.7|6.2|206.0|0|28|isothermal
Si|18.7|6.2|120.0|0|28|adiabatic
Sn|r|4|-0.2|4|32
Sn|r|5.0|-0.36|4|20
Sn|-269|11.3|0.26|4|57
Ta|24|17.5|1.01|3|68
Te|20|3-9|530.0|0|20
Te|27|5|784.0|0|77
Te|22|8.8|536.0|0|67
Te|20|8.8|621.0|0|67
Tl|24|17.5|2.4|4|68
W|24|17.5|1.18|3|68
Zn|r|6-10|4.10|4|20
Zn|16|8-21|9.53|4|74
Zn|20|5-11|10.4|4|80
Zn|22|25|3.3|4|5`);
