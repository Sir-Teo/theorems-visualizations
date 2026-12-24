// Models for Energy 7.1–7.3: a resistive line at both ends, Kelvin's cheapest wire, the reach and copper of 1880s feeders,
// the 1891 line, and polyphase loads. SI units inside unless a name says otherwise. All steady state; shunt currents, corona and skin effect left out.

export const SQ3 = Math.sqrt(3);
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const logseq = (a, b, n) => seq(Math.log(a), Math.log(b), n, Math.exp);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ── 7.1: three wires, resistance R each, load power P (three-phase) at power factor pf ── */
/** State of the line. V is line to line (V), held at the 'town' or at the 'station'. ok: false when P cannot arrive; then `most` arrives.
 *  With u = V_town²: V_station² = u + 2PR + P²R²/(pf² u). `far: true` picks the other solution, with the larger current. */
export function line({ P, V, R, pf = 1, hold = 'town', far = false }) {
  let u = V * V, most = Infinity;
  if (hold === 'station') {
    most = (V * V) / (2 * R * (1 + 1 / pf));
    if (P > most * (1 + 1e-12)) return { ok: false, most };
    const b = (V * V - 2 * P * R) / 2, c = (P * R) / pf, root = Math.sqrt(Math.max(0, b * b - c * c));
    u = far ? (c * c) / (b + root) : b + root;
  }
  const town = Math.sqrt(u), I = P / (SQ3 * town * pf), loss = 3 * I * I * R;
  /** Line voltage where the share s of the way (0 station, 1 town) is done, and the power passing there. */
  const at = (s) => { const r = (1 - s) * R, a = town + (P * r) / town, t = (P * r * Math.sqrt(1 / (pf * pf) - 1)) / town; return { V: Math.hypot(a, t), P: P + loss * (1 - s) }; };
  return { ok: true, most, town, station: at(0).V, I, loss, sent: P + loss, at };
}
/** Lowest station voltage from which P can still arrive. */
export const leastStation = (P, R, pf = 1) => Math.sqrt(2 * P * R * (1 + 1 / pf));

/* Kelvin 1881: 70 pounds a ton (he takes 1,000 kg), density 8.9, interest 5%, 10 pounds per horse-power-year (746 W), current on half the time, 1,640 abohm cm. */
export const KELVIN = { rho: 1.64e-8, metal: 70e-3 * 8900 * 0.05, heat: (10 / 746) * 0.5 };
/** Yearly cost in pounds of n wires of section A (m²), length L (m), current I (A); heat is dearer by the factor `dear`. */
export const yearly = ({ A, I, L, n = 3, dear = 1 }) => { const metal = n * KELVIN.metal * A * L, heat = (n * KELVIN.heat * dear * I * I * KELVIN.rho * L) / A; return { metal, heat, sum: metal + heat }; };
export const bestDensity = (dear = 1) => Math.sqrt(KELVIN.metal / (KELVIN.heat * dear * KELVIN.rho));
export const bestSection = (I, dear = 1) => I / bestDensity(dear);

/* ── 7.2: feeders of the 1880s ── */
export const COPPER = { rho: 1.72e-8, density: 8960 };
/** Loss allowed on the wire, as a share of what the wire delivers, when f (share of the power at the lamps) is allowed in all and each of two transformers loses t of its input. */
export const wireShare = (f, t = 0) => (1 + f) * (1 - t) ** 2 - 1;
/** Farthest load (m) for a two-wire feeder at voltage V with current density J (A/m²). */
export const reach = (V, g, J, rho = COPPER.rho) => (g > 0 ? (g * V) / (2 * rho * J) : 0);
/** One feeder: P at the lamps (W), distance L (m). kind 'two', 'three' (outer wires at 2V with a full neutral) or 'high' (transformers with loss t at both ends). */
export function feeder({ P, L, V, f, t = 0, kind = 'two' }) {
  const high = kind === 'high', U = kind === 'three' ? 2 * V : V, g = high ? wireShare(f, t) : f, D = high ? P / (1 - t) : P;
  if (!(g > 0)) return { ok: false, g };
  const A = (2 * COPPER.rho * L * D) / (U * U * g), I = D / U, wires = kind === 'three' ? 3 : 2;
  return { ok: true, g, A, I, J: I / A, wires, mass: wires * A * L * COPPER.density, diameter: 2 * Math.sqrt(A / Math.PI), sent: high ? (D * (1 + g)) / (1 - t) : D * (1 + g) };
}
/** Stations on a rectangle w × h whose circles of radius r cover it: the better of a honeycomb and a square-like grid. Not proved to be the fewest. */
export function cover(w, h, r) {
  let best = null; const side = SQ3 * r, rows = Math.max(1, Math.ceil((h - r) / (1.5 * r) + 1 - 1e-9)), a = Math.ceil(w / side - 1e-9), b = Math.ceil(w / side + 0.5 - 1e-9), hex = Math.ceil(rows / 2) * a + Math.floor(rows / 2) * b;
  if (2 * r > h * 1e-3) for (let m = Math.max(1, Math.ceil(h / (2 * r) - 1e-9)); m <= Math.ceil(h / (2 * r)) * 2 + 1; m++) { const q = 4 * r * r - (h / m) ** 2; if (q <= 0) continue; const n = Math.ceil(w / Math.sqrt(q) - 1e-9); if (!best || n * m < best.count) best = { count: n * m, n, m }; }
  if (best && best.count <= hex) { const { n, m, count } = best; return { count, points: () => Array.from({ length: count }, (_, i) => [((i % n) + 0.5) * (w / n), (Math.floor(i / n) + 0.5) * (h / m)]) }; }
  return { count: hex, points: () => { const top = r + 1.5 * r * (rows - 1), y0 = r / 2 - (top - h) / 2, x0 = -(Math.min(a, rows > 1 ? b - 0.5 : a) * side - w) / 2, out = []; for (let j = 0; j < rows; j++) { const n = j % 2 ? b : a; for (let i = 0; i < n; i++) out.push([x0 + (i + (j % 2 ? 0 : 0.5)) * side, y0 + 1.5 * r * j]); } return out; } };
}

/* Lauffen–Frankfurt 1891 (Thompson 1895, pp. 106–110): 170 km, three wires of 4 mm. */
export const LAUFFEN = { L: 170e3, d: 4e-3, hp: 735.5, tests: [{ name: '7,500–8,500 V to earth', V: 8000 * SQ3, lo: 0.685, hi: 0.752, mean: 0.74 }, { name: '25,000 V between wires', V: 25000, mean: 0.75 }] };
export const lauffenWire = () => (COPPER.rho * LAUFFEN.L) / ((Math.PI * LAUFFEN.d ** 2) / 4);
/** Of the turbine's power: what the line loses, what the two ends lose if both are equally efficient, what is delivered. P: power leaving the line (W). */
export function lauffen(P, V, total) { const x = (P * lauffenWire()) / (V * V), wire = 1 / (1 + x), end = Math.sqrt(total / wire); return { x, wire, end, line: end * (1 - wire), ends: 1 - end + end * wire * (1 - end), total }; }

/* ── 7.3: polyphase loads. Phase voltages cos(τ − θ_k), size 1; phase k has conductance g_k and the common load angle φ ── */
export const THETA = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
const add = (zs) => zs.reduce((s, z) => [s[0] + z[0], s[1] + z[1]], [0, 0]), abs = (z) => Math.hypot(z[0], z[1]);
/** Star load on three stiff phases, neutral wire joined or cut. Voltages and currents as phasors at τ = 0; powers in units of g·V²(peak)/2, that is of one full lamp group. */
export function star(g, phi = 0, neutral = true) {
  const e = THETA.map((a) => [Math.cos(a), -Math.sin(a)]), G = g[0] + g[1] + g[2], sum = add(e.map((z, k) => [g[k] * z[0], g[k] * z[1]])), shift = neutral || !(G > 0) ? [0, 0] : [sum[0] / G, sum[1] / G];
  const u = e.map((z) => [z[0] - shift[0], z[1] - shift[1]]), c = Math.cos(phi), s = Math.sin(phi);
  const i = u.map((z, k) => [g[k] * (z[0] * c + z[1] * s), g[k] * (z[1] * c - z[0] * s)]);
  const mean = u.reduce((q, z, k) => q + g[k] * (z[0] ** 2 + z[1] ** 2) * c, 0), two = add(u.map((z, k) => { const p = z[0] * i[k][0] - z[1] * i[k][1], q = z[0] * i[k][1] + z[1] * i[k][0]; return [p, q]; }));
  const real = (z, t) => z[0] * Math.cos(t) - z[1] * Math.sin(t);
  /** Instantaneous powers at the angle τ = ωt. */
  const power = (t) => { const p = u.map((z, k) => 2 * real(z, t) * real(i[k], t)); return { p, total: p[0] + p[1] + p[2] }; };
  return { e, u, i, shift, mean, ripple: abs(two), neutral: abs(add(i)), volts: u.map(abs), power };
}
/** Angles of n phases; two phases are taken 90° apart. */
export const phases = (n) => (n === 2 ? [0, Math.PI / 2] : Array.from({ length: n }, (_, k) => (2 * Math.PI * k) / n));
/** n equal loads with neutral wire: current cos x + h cos 3x in each phase, voltage a pure cosine. */
export function equalLoads(n, h = 0, phi = 0) {
  const th = phases(n), cur = (x) => Math.cos(x - phi) + h * Math.cos(3 * (x - phi)), currents = (t) => th.map((a) => cur(t - a)), back = (t) => currents(t).reduce((s, x) => s + x, 0), power = (t) => th.map((a) => 2 * Math.cos(t - a) * cur(t - a)), total = (t) => power(t).reduce((s, x) => s + x, 0);
  const T = seq(0, 2 * Math.PI, 720), P = T.map(total), rms = (f) => Math.sqrt(T.slice(1).reduce((s, t) => s + f(t) ** 2, 0) / 720);
  return { th, currents, back, power, total, mean: n * Math.cos(phi), lo: Math.min(...P), hi: Math.max(...P), backShare: rms(back) / rms(cur) };
}

/* Metal for the same power, distance and loss, power factor 1. The metal is divided in the best way: section of each wire in proportion to its rms current. */
/** Sum of the rms currents for unit power, when `span` ('wires' or 'earth') is limited to 1 in the sense `size` ('rms' or 'peak'). Peak means: the same crest as a sine of rms 1. */
export function wireCurrents(system, span, size) {
  const w = span === 'wires', k = Math.SQRT2;
  switch (system) {
    case 'three': return Array(3).fill(w ? 1 / SQ3 : 1 / 3);
    case 'one': return Array(2).fill(w ? 1 : 1 / 2);
    case 'earthed': return [1, 1];
    case 'two': return w ? [1 / k, 1 / k, 1] : [1 / 2, 1 / 2, 1 / k];
    case 'dc': return Array(2).fill((w ? 1 : 1 / 2) / (size === 'peak' ? k : 1));
    default: throw new Error(system);
  }
}
const need = (c) => c.reduce((s, x) => s + x, 0) ** 2;
/** Metal relative to three-phase with three wires on the same basis. */
export const metal = (system, span, size) => need(wireCurrents(system, span, size)) / need(wireCurrents('three', span, size));
