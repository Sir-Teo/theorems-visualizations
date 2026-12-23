// Models for TECH 8.5–8.7: a loom's crank circle, a card-controlled lift, a toy card engine, and two ways to keep a seed out.

/* ── 8.5 the power loom ── angles in degrees, counted from the front centre, when the reed beats up */
export const CRANK = 3, ARM = 12; // inches: the worked example of Taylor, Cotton Weaving and Designing
export const LOOM = { heald: 9, lift: 4, shuttle: 1, length: 11, speed: 360 }; // inches and in/s; heald, lift and speed are our assumptions
const rad = Math.PI / 180, mod = (x, m) => ((x % m) + m) % m;
/** Distance of the reed from its front position (in). */
export const reedAt = (deg) => CRANK + ARM - (CRANK * Math.cos(deg * rad) + Math.sqrt(ARM ** 2 - (CRANK * Math.sin(deg * rad)) ** 2));
/** Share of full opening of the shed. Healds level at the top centre (270°), open for `dwell` of a turn, smooth in between. */
export function shedAt(deg, dwell) {
  const a = mod(deg - 270, 360), move = 180 * (1 - dwell), s = a < move ? a / move : a <= 360 - move ? 1 : (360 - a) / move;
  return (1 - Math.cos(Math.PI * s)) / 2;
}
/** Height of the shed where the front of the shuttle runs, 1 in ahead of the reed (in). */
export const roomAt = (deg, dwell) => Math.max(0, (LOOM.lift * shedAt(deg, dwell) * (reedAt(deg) - LOOM.shuttle)) / LOOM.heald);
/** First and last angle at which the shuttle has room. */
export function windowOf(dwell, need = LOOM.shuttle) {
  let first = null, last = null;
  for (let i = 0; i <= 3600; i++) if (roomAt(i / 10, dwell) >= need) { first ??= i / 10; last = i / 10; }
  return first === null ? null : { start: first, end: last };
}
export const flightTime = (width) => (width + LOOM.length) / LOOM.speed; // s, from first entry to last exit
/** One pick: entry angle, picks per minute, cloth width (in), dwell as a share of a turn. */
export function pick({ entry, rate, width, dwell }) {
  const w = windowOf(dwell), turn = 6 * rate * flightTime(width), exit = entry + turn, opens = entry >= w.start && entry <= w.end, out = exit <= w.end;
  return { ...w, turn, exit, fault: !opens ? (entry < w.start ? 'early' : 'shut') : out ? null : 'late', stop: !opens ? entry : out ? null : w.end, fastest: (w.end - w.start) / (6 * flightTime(width)), fastestHere: Math.max(0, (w.end - entry) / (6 * flightTime(width))) };
}
export const PIECE = 24 * 36 * 100; // picks in one of Baines's pieces: 24 yards at 100 picks to the inch
export const piecesPerWeek = (looms, rate, hours) => (looms * rate * 60 * hours) / PIECE;
export const impliedRate = (pieces, looms, hours) => (pieces * PIECE) / (looms * 60 * hours);
/** Share of the fall from year a to the last row that had happened by year y. rows: [year, …], value in column c. */
export function fallShare(rows, c, a, y) {
  const at = (z) => rows.find((r) => r[0] === z)[c], end = rows.at(-1)[c];
  return (at(a) - at(y)) / (at(a) - end);
}

/* ── 8.6 cards ── a card is an array of 0 and 1, 1 = hole */
export const HOOKS = 12;
/** Which hooks rise: with Jacquard's machine a hole lifts, with Bouchon's and Falcon's the solid card lifts. */
export const liftOf = (card, rule) => card.map((h) => (rule === 'jacquard' ? h === 1 : h === 0));
/** The hook that warp thread j hangs from. */
export const hookOf = (j, tie, n = HOOKS) => { if (tie === 'repeat') return j % n; const m = j % (2 * n); return m < n ? m : 2 * n - 1 - m; };
/** cloth[i][j] is true where warp j lies over weft i: the drawdown of lesson 1.9, with one card in place of each row of the lifting plan. */
export const weave = (cards, rule, tie, picks, warps) => Array.from({ length: picks }, (_, i) => { const up = liftOf(cards[i % cards.length], rule); return Array.from({ length: warps }, (_, j) => up[hookOf(j, tie, up.length)]); });
/** Does the cloth hold together? Threads are points, "lies over" an arrow; it holds if every point can be reached from every other. */
export function holds(cards, rule) {
  const L = cards.map((c) => liftOf(c, rule)), P = L.length, W = L[0].length, over = (a, b) => (a < P ? !L[a][b - P] : L[b][a - P]);
  const reach = (back) => { const seen = new Set([0]), todo = [0]; while (todo.length) { const a = todo.pop(), wefts = a >= P; for (let b = wefts ? 0 : P; b < (wefts ? P : P + W); b++) if (!seen.has(b) && (back ? over(b, a) : over(a, b))) { seen.add(b); todo.push(b); } } return seen.size; };
  return reach(false) === P + W && reach(true) === P + W;
}
/** Longest run of crossings on one side of the cloth, along warp and weft, in an endless repeat (Infinity if a thread never crosses over). */
export function longestFloat(cards, rule, tie) {
  const P = cards.length, W = (tie === 'repeat' ? 1 : 2) * cards[0].length, C = weave(cards, rule, tie, P, W);
  const run = (n, at) => { let best = 0, now = 0; for (let i = 0; i < 2 * n; i++) { now = i && at(i % n) === at((i - 1) % n) ? now + 1 : 1; best = Math.max(best, now); } return best >= 2 * n ? Infinity : best; };
  let m = 0; for (let j = 0; j < W; j++) m = Math.max(m, run(P, (i) => C[i][j])); for (let i = 0; i < P; i++) m = Math.max(m, run(W, (j) => C[i][j]));
  return m;
}
const grid = (f) => Array.from({ length: HOOKS }, (_, i) => Array.from({ length: HOOKS }, (_, j) => (f(i, j) ? 1 : 0)));
const inside = (i, j) => Math.abs(i - 5.5) + Math.abs(j - 5.5) <= 5; // a lozenge
export const DESIGNS = {
  twill: grid((i, j) => (j - i + 12) % 4 < 2), // the 2/2 twill of lesson 1.9
  bare: grid(inside),
  bound: grid((i, j) => (inside(i, j) ? (j - i + 12) % 4 < 3 : (j - i + 12) % 4 < 1)),
};
/** Card engine: raise x to the power n. Cards: 1 multiply, 2 subtract one, and 3 "go back two cards while the count is above 0". */
export function engine(x, n, { decide, pairs }) {
  const store = { product: 1, x, count: n }, trace = [{ card: 0, ...store }], limit = decide ? 1000 : pairs * 2;
  let card = 1;
  for (let s = 0; s < limit; s++) {
    const kind = decide ? card : ((card - 1) % 2) + 1; let next = card + 1;
    if (kind === 1) store.product *= x; else if (kind === 2) store.count -= 1; else next = store.count > 0 ? 1 : 0;
    trace.push({ card, kind, ...store }); if (!next) break; card = next;
  }
  return trace;
}

/* ── 8.7 the gin ── inches */
const erf = (x) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y; };
export const SPREAD = 0.15; // seeds differ in width by 15% (standard deviation), our assumption
/** Contact angle of a round seed of width w resting on two touching rollers of diameter d (degrees from the line of centres). */
export const nipAngle = (d, w) => Math.acos(d / (d + w)) / rad;
/** Widest seed that two touching rollers of diameter d drag in, with friction coefficient mu: tan(angle) = mu. */
export const widestBitten = (d, mu) => d * (Math.sqrt(1 + mu * mu) - 1);
/** Share of seeds (mean width w) narrower than a limit. */
export const shareBelow = (limit, w) => (1 + erf((limit / w - 1) / (SPREAD * Math.SQRT2))) / 2;
/** Growth in per cent from a to b. */
export const growth = (a, b) => 100 * (b / a - 1);
/** People missing from the land of 1790 at a census, compared with growth at the national rate since the census before. */
export const shortfall = (old0, old1, all0, all1) => (old0 * all1) / all0 - old1;
/** The same for the southern states of 1790 alone, against all land outside New England and the middle states. a, b: rows of ENSLAVED.
 *  known = true leaves out land that no census before b had covered, where people may have been enslaved already. */
export const southGap = (a, b, known = false) => shortfall(a[2] - a[4], b[2] - b[4], a[1] - a[4], b[1] - b[4] - (known ? b[5] : 0));
