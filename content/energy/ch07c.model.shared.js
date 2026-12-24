// Models for ENERGY 7.7–7.9: AC and DC links, DC power flow with line limits, N−1 tests and a toy cascade.
// Powers in MW, voltages in kV, lengths in km.

/* ── 7.7 links ── */
export const LINE = { kV: 400, ohm: 0.02 }; // voltage between phases and resistance of one wire per km
/** Line loss ÷ delivered power of a balanced three-phase line at power factor 1. */
export const acLoss = (P, km, l = LINE) => (P * l.ohm * km) / l.kV ** 2;
/** The same for two wires of the same metal with the same peak voltage to earth: ±√(2/3)·kV. */
export const dcLineLoss = (P, km, l = LINE) => 0.75 * acLoss(P, km, l);
/** Two stations, each losing the share s of the power, and the line. */
export const dcLoss = (P, km, s, l = LINE) => 2 * s + dcLineLoss(P, km, l);
export const lossCrossing = (P, s, l = LINE) => (2 * s) / (0.25 * acLoss(P, 1, l));
/** Length at which the cheaper DC line has paid for its stations. extra: price of the stations in km of AC line; percent: DC line price in % of the AC line price per km. With whole numbers the only rounding is that of one division, so 300 km comes out as exactly 300. */
export const breakEven = (extra, percent) => (percent < 100 ? (100 * extra) / (100 - percent) : Infinity);
/** Charging power of a cable in Mvar per km; C in microfarads per km. */
export const charging = (kV, C, hz = 50) => 2 * Math.PI * hz * C * 1e-6 * kV ** 2;
/** Rating in MVA for one and the same current in the core, 1,443 A. */
export const rating = (kV) => 2.5 * kV;
/** Largest reactive power anywhere in the cable. ends: 1 if one end supplies it, 2 if both ends share it. */
export const chargingPeak = (kV, C, km, ends) => (charging(kV, C) * km) / ends;
/** Real power that the rating leaves room for, as a share of the rating. */
export const roomLeft = (kV, C, km, ends) => { const q = chargingPeak(kV, C, km, ends) / rating(kV); return q >= 1 ? 0 : Math.sqrt(1 - q * q); };
export const fullLength = (kV, C, ends) => (ends * rating(kV)) / charging(kV, C);

/* ── DC power flow ── */
/** A grid from its tables: bus [id, load], gen [bus, most, cost], line [from, to, x, limit, tap]. */
export function makeGrid(d) {
  const ix = new Map(d.bus.map((b, i) => [b[0], i])), g = { data: d, n: d.bus.length, m: d.line.length, id: d.bus.map((b) => b[0]), load: d.bus.map((b) => b[1]), from: d.line.map((l) => ix.get(l[0])), to: d.line.map((l) => ix.get(l[1])), w: d.line.map((l) => 1 / (l[2] * (l[4] ?? 1))), cap: d.line.map((l) => l[3]), genBus: d.gen.map((q) => ix.get(q[0])) };
  g.total = g.load.reduce((a, b) => a + b, 0); g.names = d.line.map((l) => `${l[0]}–${l[1]}`);
  g.all = new Array(g.m).fill(1); g.bridge = g.names.map((_, e) => split(g, without(g, [e])).count > 1); return g;
}
export const without = (g, lines) => { const on = g.all.slice(); for (const e of lines) if (e >= 0) on[e] = 0; return on; };
/** Islands of the grid: the island of every bus, and how many there are. */
export function split(g, on) {
  const of = new Array(g.n).fill(-1); let count = 0;
  for (let i = 0; i < g.n; i++) if (of[i] < 0) { const stack = [i]; of[i] = count; while (stack.length) { const a = stack.pop(); for (let e = 0; e < g.m; e++) if (on[e]) { const b = g.from[e] === a ? g.to[e] : g.to[e] === a ? g.from[e] : -1; if (b >= 0 && of[b] < 0) { of[b] = count; stack.push(b); } } } count++; }
  return { of, count };
}
/** Power put in at every bus: dispatch minus load, load scaled by k. */
export function injection(g, out, k = 1) { const p = g.load.map((x) => -k * x); out.forEach((x, i) => { p[g.genBus[i]] += x; }); return p; }
/** Angles and line flows. Every island has one bus as reference; its injections must add up to zero. Cholesky without pivoting: the reduced matrix is positive definite. */
export function flows(g, on, inj, isl = split(g, on)) {
  const n = g.n, A = new Float64Array(n * n), b = Float64Array.from(inj), ref = new Set(); for (let i = 0; i < n; i++) if (![...ref].some((r) => isl.of[r] === isl.of[i])) ref.add(i);
  for (let e = 0; e < g.m; e++) if (on[e]) { const i = g.from[e], j = g.to[e], w = g.w[e]; A[i * n + i] += w; A[j * n + j] += w; A[i * n + j] -= w; A[j * n + i] -= w; }
  for (const r of ref) { for (let i = 0; i < n; i++) A[r * n + i] = A[i * n + r] = 0; A[r * n + r] = 1; b[r] = 0; }
  for (let j = 0; j < n; j++) { let s = A[j * n + j]; for (let k = 0; k < j; k++) s -= A[j * n + k] ** 2; const d = Math.sqrt(s); A[j * n + j] = d; for (let i = j + 1; i < n; i++) { let q = A[i * n + j]; if (q === 0 && j === 0) continue; for (let k = 0; k < j; k++) q -= A[i * n + k] * A[j * n + k]; A[i * n + j] = q / d; } }
  for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= A[i * n + k] * b[k]; b[i] = s / A[i * n + i]; }
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < n; k++) s -= A[k * n + i] * b[k]; b[i] = s / A[i * n + i]; }
  return { angle: Array.from(b), flow: g.w.map((w, e) => (on[e] ? w * (b[g.from[e]] - b[g.to[e]]) : 0)) };
}
/** Change of every flow per MW sent from bus i to bus j. */
export const transfer = (g, on, i, j) => { const p = new Array(g.n).fill(0); p[i] += 1; p[j] -= 1; return flows(g, on, p).flow; };
/** Line outage factors: the share of the lost flow that every other line takes over; null if losing line k splits the grid. */
export function outageFactors(g, on, k) { const h = transfer(g, on, g.from[k], g.to[k]); if (split(g, on.map((x, e) => (e === k ? 0 : x))).count > split(g, on).count) return null; return h.map((x, e) => (e === k ? -1 : x / (1 - h[k]))); }
export const TOL = 1e-4; // a line counts as over its limit from 100.01% on: the cheapest dispatch puts lines exactly at 100%
export const over = (share, level = 1) => share > level * (1 + TOL);
/** For every line k that can be lost: null if it is out already or splits the grid, else the loading of every line. */
export function losses(g, on, inj) {
  const f = flows(g, on, inj).flow, rows = [];
  for (let k = 0; k < g.m; k++) { const l = on[k] ? outageFactors(g, on, k) : null; rows.push(l && l.map((x, e) => (e === k || !on[e] ? 0 : Math.abs(f[e] + x * f[k]) / g.cap[e]))); }
  return { base: f.map((x, e) => Math.abs(x) / g.cap[e]), rows };
}

/* ── 7.8 capacity ── */
/** Largest power from S to T: with flows set by the reactances, and with flows steered at will (maximum flow through four nodes: the smallest cut). lines: [from, to, x, limit], nodes 0 = S, 1 = a, 2 = b, 3 = T. */
export function forced(lines, nodes = 4) { const g = makeGrid({ bus: Array.from({ length: nodes }, (_, i) => [i, 0]), gen: [], line: lines }), h = transfer(g, g.all, 0, nodes - 1); let cap = Infinity, first = 0; h.forEach((x, e) => { const c = Math.abs(x) > 1e-12 ? g.cap[e] / Math.abs(x) : Infinity; if (c < cap - 1e-9) { cap = c; first = e; } }); return { cap, first, share: h, angle: flows(g, g.all, [1, ...new Array(nodes - 2).fill(0), -1]).angle[0] - flows(g, g.all, [1, ...new Array(nodes - 2).fill(0), -1]).angle[nodes - 1] }; }
export function steered(lines, nodes = 4) { let best = Infinity; for (let s = 0; s < 1 << (nodes - 2); s++) { const inside = (v) => v === 0 || (v < nodes - 1 && ((s >> (v - 1)) & 1) === 1); best = Math.min(best, lines.reduce((a, l) => a + (inside(l[0]) !== inside(l[1]) ? l[3] : 0), 0)); } return best; }
/** An old line (x = 1, limit 100 MW) and a new one beside it with reactance x and limit c. */
export const pair = (x, c) => ({ old: x / (1 + x), added: 1 / (1 + x), cap: Math.min((100 * (1 + x)) / x, c * (1 + x)) });

/* ── 7.9 toy cascade ── */
/** Line `first` is lost; then every line above trip × limit opens at once, again and again. out: output of every station; k scales the loads. In every island all outputs or all loads, whichever are larger together, are cut by one factor; nothing is raised again. Load and output at one bus are kept apart, and `lost` is a share of the whole load. */
export function cascade(g, out, first, trip, k = 1) {
  const on = without(g, [first]), gen = new Array(g.n).fill(0), load = g.load.map((x) => k * x), rounds = []; out.forEach((x, i) => { gen[g.genBus[i]] += x; }); let opened = [first];
  for (;;) {
    const isl = split(g, on), up = new Array(isl.count).fill(0), down = new Array(isl.count).fill(0); isl.of.forEach((c, i) => { up[c] += gen[i]; down[c] += load[i]; });
    for (let i = 0; i < g.n; i++) { const c = isl.of[i], m = Math.min(up[c], down[c]); if (up[c] > 0) gen[i] *= m / up[c]; if (down[c] > 0) load[i] *= m / down[c]; }
    const share = flows(g, on, gen.map((x, i) => x - load[i]), isl).flow.map((x, e) => Math.abs(x) / g.cap[e]);
    rounds.push({ opened, share, on: on.slice(), gen: gen.slice(), load: load.slice(), islands: isl.count, lost: 1 - load.reduce((a, x) => a + x, 0) / (k * g.total) });
    opened = share.flatMap((x, e) => (on[e] && over(x, trip) ? [e] : [])); if (!opened.length) return { rounds, lines: rounds.reduce((a, r) => a + r.opened.length, 0), lost: rounds.at(-1).lost, atOnce: rounds[0].lost };
    for (const e of opened) on[e] = 0;
  }
}
