// Models for TECH 8.8 (locomotive), 8.9 (railway time) and 8.10 (steamship and screw). No drawing here.
import { ENGINES, PLACES, RUN_STARTS, ROCKET_RUNS, TRIALS } from './ch08c.data.shared.js';

/* ── 8.8 the engine: pounds, feet, hours; pressures in lb per square inch ── */
/** Saturated steam: IAPWS supplementary release on saturation properties. T in kelvin → absolute pressure (psi) and density (lb per cubic foot). */
export function steamAt(T) {
  const q = 1 - T / 647.096, a = [-7.85951783, 1.84408259, -11.7866497, 22.6807411, -15.9618719, 1.80122502], n = [1, 1.5, 3, 3.5, 4, 7.5];
  const c = [-2.0315024, -2.6830294, -5.38626492, -17.2991605, -44.7586581, -63.9201063], m = [2, 4, 8, 18, 37, 71];
  const p = 22.064e6 * Math.exp((647.096 / T) * a.reduce((s, x, i) => s + x * q ** n[i], 0)), rho = 322 * Math.exp(c.reduce((s, x, i) => s + x * q ** (m[i] / 6), 0));
  return { p: p / 6894.757, rho: rho * 0.06242796, pa: p, kg: rho };
}
const STEAM = Array.from({ length: 221 }, (_, i) => steamAt(320 + i * 0.5)); // 320 to 430 K
const look = (x, from, to) => { let a = 0, b = STEAM.length - 1; if (x <= STEAM[0][from]) return (STEAM[0][to] * x) / STEAM[0][from]; while (b - a > 1) { const k = (a + b) >> 1; if (STEAM[k][from] <= x) a = k; else b = k; } return STEAM[a][to] + ((STEAM[b][to] - STEAM[a][to]) * (x - STEAM[a][from])) / (STEAM[b][from] - STEAM[a][from]); };
export const densityOf = (p) => look(p, 'p', 'rho'), pressureOf = (rho) => look(rho, 'rho', 'p');
export const ROCKET = { bore: 8, stroke: 16.5, wheel: 56.5, boiler: 50, weight: 9520, train: 17, tubes: 25, tubeIn: 3, tubeFt: 6, fire: 20 };
export const AIR = 14.7, SHARE = 0.75, START = 0.85, WATER = 62.4, REST = 9; // atmosphere; share of the indicated pull that reaches the rail; cylinder over boiler pressure at the start; lb per cubic foot of water; lb of resistance per ton
/** d²l/D: pull per psi (lb) and, read as square inches, the steam volume used per length travelled. */
export const GEAR = (ROCKET.bore ** 2 * ROCKET.stroke) / ROCKET.wheel;
const swept = (mph) => (GEAR / 144) * mph * 5280; // cubic feet of cylinder filled per hour
export const FULL = START * ROCKET.boiler; // gauge pressure in the cylinder with the regulator wide open
/** Water used (cubic feet per hour) when steam enters at full pressure during the whole stroke. */
export const waterNeeded = (mph) => (densityOf(FULL + AIR) * swept(mph)) / WATER;
/** Speed at which a boiler making `water` cubic feet per hour can no longer keep the cylinders at full pressure. */
export const runOut = (water) => (water * WATER) / (densityOf(FULL + AIR) * swept(1));
/** Mean effective pressure at `mph` with `water` at most; `early` closes the steam valve before the end of the stroke and lets the steam expand (pressure × volume constant). */
export function meanPressure(mph, water, early = false) {
  const need = waterNeeded(mph); if (need <= water) return FULL;
  if (!early) return Math.max(0, pressureOf((water * WATER) / swept(mph)) - AIR);
  const c = water / need; return Math.max(0, (FULL + AIR) * c * (1 - Math.log(c)) - AIR);
}
export const horsepower = (pull, mph) => (pull * mph) / 375;
/** The three limits of the pull at the rail (lb). `grip` × weight on the driven wheels: half the engine, an assumption. */
export function pulls(mph, water, grip, early = false) {
  const cylinder = SHARE * GEAR * FULL, rail = grip * (ROCKET.weight / 2), steam = SHARE * GEAR * meanPressure(mph, water, early);
  const pull = Math.min(rail, steam); return { cylinder, rail, steam, pull, limit: rail <= steam ? 'rail' : steam < cylinder - 1e-6 ? 'steam' : 'cylinder' };
}
/** Highest steady speed of a train of `tons`; 0 if it cannot be started; the search stops at 60 mph. */
export function balance(tons, water, grip, early = false) {
  const need = REST * tons, spare = (v) => pulls(v, water, grip, early).pull - need; if (spare(0) < 0) return 0;
  let a = 0, b = 60; if (spare(b) >= 0) return b; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (spare(m) >= 0) a = m; else b = m; } return a;
}

/* 8.8 the fire. Water per lb of coke = E(1 − exp(−k·surface/coke per hour)); E and k from Rocket and the older engines, Sans Pareil is left out as a test. */
const engine = (key) => ENGINES.find((e) => e.key === key), surface = (e) => e.fire + e.tubes, coke = (e) => e.water * e.per;
export const FIT = (() => {
  const A = engine('rocket'), B = engine('old'), xa = surface(A) / coke(A), xb = surface(B) / coke(B), want = A.per / B.per; let lo = 0.5, hi = 40;
  const ratio = (k) => (1 - Math.exp(-k * xb)) / (1 - Math.exp(-k * xa)); for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (ratio(m) < want) lo = m; else hi = m; }
  return { k: lo, E: WATER / A.per / (1 - Math.exp(-lo * xa)) };
})();
export const boiled = (cokeRate, area) => (cokeRate <= 0 ? 0 : (FIT.E * cokeRate * (1 - Math.exp((-FIT.k * area) / cokeRate))) / WATER);
export const cokeFor = (water, area) => { let a = 1, b = 5000; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (boiled(m, area) < water) a = m; else b = m; } return a; };
/** n tubes with together the same opening as Rocket's 25 tubes of 3 inches: diameter (inches) and heating surface (square feet, 6 ft long). */
export const tubesOf = (n) => { const d = ROCKET.tubeIn * Math.sqrt(ROCKET.tubes / n); return { d, area: (n * Math.PI * d * ROCKET.tubeFt) / 12 }; };
export const areaOf = (n) => ROCKET.fire + tubesOf(n).area;
/** Fire drawn by the chimney alone burns BARE lb of coke per hour (chosen); every cubic foot of water that leaves as exhaust adds `blast` lb. */
export const BARE = 100, RAINHILL = (18.24 * 11.7 - BARE) / 18.24, BETTER = (cokeFor(30, areaOf(25)) - BARE) / 30;
/** Most water the boiler can turn into steam when all of it is used and drives the fire: the fixed point w = boiled(BARE + blast·w). */
export function steady(n, blast) { const A = areaOf(n), f = (w) => boiled(BARE + blast * w, A) - w; let a = 0, b = 120; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; } return a; }
/** State of the fire at a speed with the regulator wide open. */
export function fireAt(mph, n, blast, top = steady(n, blast)) { const need = waterNeeded(mph), used = Math.min(need, top), burnt = BARE + blast * used; return { need, used, burnt, made: boiled(burnt, areaOf(n)), short: need > top }; }

/* 8.8 the timed runs */
export const mphOf = (seconds, miles = 1.5) => (miles * 3600) / seconds;
/** All 40 runs in order: journey 0 or 1, direction, start (s after the start of the journey), seconds, mph. */
export const RUNS = ROCKET_RUNS.flatMap((J, j) => J.east.flatMap((s, i) => [{ j, dir: 'east', trip: 2 * i + 1, at: RUN_STARTS[j].east[i], s, mph: mphOf(s) }, { j, dir: 'west', trip: 2 * i + 2, at: RUN_STARTS[j].west[i], s: J.west[i], mph: mphOf(J.west[i]) }]));
export const PRINTED_BEST = 29.25;
const sum = (a) => a.reduce((s, x) => s + x, 0);
/** Three honest averages of one journey (or both). */
export function speeds(js = [0, 1]) {
  const R = RUNS.filter((r) => js.includes(r.j)), e = R.filter((r) => r.dir === 'east'), w = R.filter((r) => r.dir === 'west'), all = sum(js.map((j) => ROCKET_RUNS[j].printedTotal));
  return { best: Math.max(...R.map((r) => r.mph)), east: mphOf(sum(e.map((r) => r.s)), 1.5 * e.length), west: mphOf(sum(w.map((r) => r.s)), 1.5 * w.length), full: mphOf(sum(R.map((r) => r.s)), 1.5 * R.length), overall: mphOf(all, 35 * js.length) };
}

/* ── 8.9 clocks ── */
/** Local mean time minus Greenwich mean time (minutes) at longitude `lon` (degrees east). */
export const offset = (lon, perDegree = 4) => perDegree * lon;
export const place = (key) => PLACES.find((p) => p.key === key);
/** Stops of train k: place, minutes by London time. */
export const stopsOf = (k) => PLACES.filter((p) => p.times && p.times[k] !== null).map((p) => ({ ...p, at: p.times[k] }));
/** The same running times from west to east: a construction, not a historical train. */
export const reversed = (stops) => { const a = stops[0].at, b = stops.at(-1).at; return stops.slice().reverse().map((p) => ({ ...p, at: a + (b - p.at) })); };
export function whereIs(stops, t) { if (t <= stops[0].at) return { lon: stops[0].lon, lat: stops[0].lat, next: 0 }; const i = stops.findIndex((p) => p.at >= t); if (i < 0) { const z = stops.at(-1); return { lon: z.lon, lat: z.lat, next: stops.length - 1 }; } const a = stops[i - 1], b = stops[i], f = (t - a.at) / (b.at - a.at); return { lon: a.lon + f * (b.lon - a.lon), lat: a.lat + f * (b.lat - a.lat), next: i }; }
export const clockText = (min) => { const t = ((Math.round(min) % 1440) + 1440) % 1440, h = Math.floor(t / 60); return `${h}:${String(t % 60).padStart(2, '0')}`; };
export const spanText = (min) => { const t = Math.round(min), h = Math.floor(t / 60), m = t % 60; return h && m ? `${h} h ${m} min` : h ? `${h} h` : `${m} min`; };
export const NOTICE = PLACES.filter((p) => p.printed !== null);
export const bestRate = () => sum(NOTICE.map((p) => p.printed * -p.lon)) / sum(NOTICE.map((p) => p.lon ** 2));
/** Best straight line in latitude through the printed offsets (least squares, slope and height both free): value at a latitude, what it leaves over, root mean square. */
export function latitudeFit() {
  const n = NOTICE.length, mx = sum(NOTICE.map((p) => p.lat)) / n, my = sum(NOTICE.map((p) => p.printed)) / n, slope = sum(NOTICE.map((p) => (p.lat - mx) * (p.printed - my))) / sum(NOTICE.map((p) => (p.lat - mx) ** 2));
  const at = (lat) => my + slope * (lat - mx), miss = NOTICE.map((p) => p.printed - at(p.lat)); return { slope, at, miss, rms: rootMean(miss) };
}
/** Printed offset minus `c` minutes per degree of longitude, for each place of the notice. */
export const longitudeMiss = (c = 4) => NOTICE.map((p) => p.printed + c * p.lon);
export const rootMean = (a) => Math.sqrt(sum(a.map((x) => x * x)) / a.length);
export const clockNow = (city, year) => { let c = null; for (const [y, m] of city.clock) if (year >= y) c = m; return c === null ? { minutes: city.sun, own: true, gap: 0 } : { minutes: c, own: false, gap: c - city.sun }; };

/* ── 8.10 ship: pounds, feet, seconds; sea water 1.99 slug per cubic foot ── */
export const SEA = 1.99, KNOT = 6080 / 3600;
const disc = (D) => (Math.PI / 4) * D * D;
/** Speed (ft/s) that an ideal disc of diameter D must give the water at the disc to make `thrust` at `knots`. */
export const induced = (thrust, knots, D) => { const V = knots * KNOT; return (-V + Math.sqrt(V * V + (2 * thrust) / (SEA * disc(D)))) / 2; };
export const loading = (thrust, knots, D) => thrust / (0.5 * SEA * disc(D) * (knots * KNOT) ** 2);
export const idealHp = (thrust, knots, D) => (thrust * (knots * KNOT + induced(thrust, knots, D))) / 550;
export const usefulHp = (thrust, knots) => (thrust * knots * KNOT) / 550;
export const idealShare = (thrust, knots, D) => usefulHp(thrust, knots) / idealHp(thrust, knots, D);
const TUG = TRIALS.find((t) => t.name.startsWith('trial 9'));
/** Drag of one hull, lb per knot²: from the calm runs at 9.2, 8 and 6 knots and the tow at 7 knots (two hulls). */
export const HULL = (() => { const q = [[9.2, 8722, 1], [8, 6213, 1], [6, 4802, 1], [7, 10278, 2]]; return sum(q.map(([v, T, n]) => T * n * v * v)) / sum(q.map(([v, , n]) => (n * v * v) ** 2)); })();
export const TUGGED = { knots: 2.8, rattler: TUG.ihp, alecto: 140.7, screw: TUG.thrust, paddles: TUG.thrust - 2 * HULL * 2.8 ** 2 };
/** Thrust (lb) of an ideal disc of area A (square feet) fed with `hp` at `knots` ahead. */
export function thrustOf(hp, knots, A) { const V = Math.max(0, knots) * KNOT, W = 550 * hp; let a = 0, b = Math.cbrt(2 * SEA * A * W * W); for (let i = 0; i < 40; i++) { const T = (a + b) / 2; if (T * (V + (-V + Math.sqrt(V * V + (2 * T) / (SEA * A))) / 2) < W) a = T; else b = T; } return b; }
/** Both ships as ideal discs. LOSS: the share of Rattler's indicated power an ideal 9 ft disc would have needed in the pull; the same share is taken for Alecto, whose
 *  disc is the one that gives its worked-out pull standing still. A ship dragged astern is taken to pull as it would standing still. */
export const LOSS = idealHp(TUGGED.screw, 2.8, 9) / TUGGED.rattler;
export const DISC = { rattler: disc(9), alecto: TUGGED.paddles ** 3 / (2 * SEA * (550 * LOSS * TUGGED.alecto) ** 2) };
export const screwPull = (ihp, knots = 0) => thrustOf(LOSS * ihp, knots, DISC.rattler), paddlePull = (ihp, knots = 0) => thrustOf(LOSS * ihp, knots, DISC.alecto);
/** Steady drift of the tied ships in knots, positive when Rattler wins. */
export function drift(r, a) { const R0 = screwPull(r), A0 = paddlePull(a), up = R0 >= A0, over = (v) => (up ? screwPull(r, v) - A0 : paddlePull(a, v) - R0) - 2 * HULL * v * v; let lo = 0, hi = 15; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (over(m) > 0) lo = m; else hi = m; } return up ? lo : -lo; }
/** Rattler's power over Alecto's at which neither moves. `drag` scales the hull drag, `loss` is the share of the screw's thrust lost by suction on its own stern. */
export const holdRatio = (drag = 1, loss = 0) => (TUGGED.rattler / TUGGED.alecto) * (((1 - loss) * TUGGED.screw - 2 * drag * HULL * 2.8 ** 2) / ((1 - loss) * screwPull(TUGGED.rattler))) ** 1.5;
/** What the pull leaves open: hull drag wrong by half either way, suction between 0 and 15% (our choice). */
export const OPEN = [holdRatio(1.5, 0.15), holdRatio(0.5, 0)];

/** Coal for one run. Scaled from Great Western, April 1838: 1340 tons, about 600 tons of coal, 3220 nautical miles at 8.66 knots, taken at 4.7 lb per horsepower-hour. */
export const GW = { tons: 1340, coal: 600, miles: 3220, knots: 8.66, rate: 4.7 };
export const coalFor = (tons, miles, knots, rate, power = 2 / 3) => GW.coal * (tons / GW.tons) ** power * (miles / GW.miles) * (knots / GW.knots) ** 2 * (rate / GW.rate);
/** Longest run on a cargo of nothing but coal. */
export const rangeOf = (tons, knots, rate, power = 2 / 3) => (GW.miles * tons) / coalFor(tons, GW.miles, knots, rate, power);
