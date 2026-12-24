// Models for ARCH 7.1 (scaling), 7.2 (tall boxes under wind) and 7.3 (the rule of the tangents). Small tables of cited numbers stand beside the model that uses them.
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n, i));
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const G0 = 9.81;

/* ── 7.1 ── strengths are assumed round values: crushing of a standing bar, bending (stretched side) of a beam or of a wall in the wind */
export const MATERIALS = {
  steel: { name: 'structural steel', rho: 7850, crush: 355e6, bend: 355e6 },
  concrete: { name: 'plain concrete', rho: 2400, crush: 40e6, bend: 4e6 },
  granite: { name: 'granite', rho: 2650, crush: 130e6, bend: 10e6 },
};
export const START = 10, PRESSURE = 5000;
// Greatest stress (Pa) in a solid block of length L and depth L/s, one metre wide or any width: it cancels.
export function blockStress(shape, load, material, L, s) {
  const { rho } = MATERIALS[material];
  if (load === 'weight') return shape === 'bar' ? rho * G0 * L : 0.75 * rho * G0 * L * s;
  return shape === 'bar' ? 3 * PRESSURE * s * s : 0.75 * PRESSURE * s * s;
}
export const blockStrength = (shape, load, material) => MATERIALS[material][shape === 'bar' && load === 'weight' ? 'crush' : 'bend'];
export const longest = (shape, material, s) => (blockStrength(shape, 'weight', material) * START) / blockStress(shape, 'weight', material, START, s);
// A bone k times as long and k^p times as thick under a body k^3 times as heavy, of which water carries the share w.
export const boneStress = (k, p, w = 0) => (1 - w) * k ** (3 - 2 * p);
export function boneLimit(reserve, p, w = 0) { // the factor k at which the stress reaches `reserve` times that of the small bone
  const e = 3 - 2 * p; if (w >= 1 || Math.abs(e) < 1e-9) return Infinity;
  const k = (reserve / (1 - w)) ** (1 / e); return k >= 1 ? k : Infinity;
}
// Exponents against body mass: [bone, diameter, length], Kokshenev et al. 2003, Table 1 (their source: Christiansen 1999). Least squares and reduced major axis.
export const BONES = {
  lsr: [['humerus', 0.3816, 0.2996], ['femur', 0.3548, 0.3014], ['tibia', 0.36, 0.2571], ['radius', 0.3868, 0.2995]],
  rma: [['humerus', 0.386, 0.3109], ['femur', 0.3599, 0.3089], ['tibia', 0.3654, 0.2767], ['radius', 0.4014, 0.321]],
};
export const meanBone = (key) => [1, 2].map((j) => BONES[key].reduce((a, r) => a + r[j], 0) / BONES[key].length); // [diameter, length]
export const stressPower = (d, l, how) => (how === 'press' ? 1 - 2 * d : 1 + l - 3 * d);

/* ── 7.2 ── */
export const E = 30e9, SHEAR = E / 2.4, WIDTH = 30, WIND = 1500 * WIDTH, STOREY = 3.5, BAY = 2.97, AREA = 30 ** 2 - 29.4 ** 2;
export const wall = (b) => (b - Math.sqrt(b * b - AREA)) / 2; // wall thickness of a square box of side b with the fixed area
export const boxI = (b) => (b ** 4 - (b - 2 * wall(b)) ** 4) / 12;
export const COLUMN = Math.sqrt(AREA / 4), COLUMNS_I = (4 * COLUMN ** 4) / 12;
// Shear stiffness per metre of wall (N/m) with windows: one bay and storey of piers and spandrels with rigid joints. `wide`, `high`: opening as shares of bay and storey. The vertical area stays: the wall is thicker by 1/(1 − wide).
export function racking(t, wide, high) {
  const te = t / (1 - wide), c = BAY * (1 - wide), d = STOREY * (1 - high), hp = STOREY - d, sb = BAY - c, K = 5 / 6;
  const open = wide > 0 && high > 0, pier = open ? hp ** 3 / (E * te * c ** 3) + hp / (K * SHEAR * te * c) : 0, joint = (open ? d : STOREY) / (SHEAR * te * (open ? c : BAY * (1 - (high > 0 ? 0 : wide))));
  const beam = open ? (STOREY / BAY) ** 2 * (sb ** 3 / (E * te * d ** 3) + sb / (K * SHEAR * te * d)) : 0;
  return STOREY / (BAY * (pier + joint + beam));
}
const coth = (x) => 1 / Math.tanh(x);
// Square box of side b, height H, uniform wind: bending as one piece, shear of the two side walls, and the extra from shear lag. Exact series for a thin-walled box whose walls resist shear with stiffness S.
export function box(H, b, wide = 0, high = 0, terms = 1500) {
  const t = wall(b), c = b - t, L = c / 2, S = racking(t, wide, high), Ithin = (2 / 3) * t * c ** 3, bend = (WIND * H ** 4) / (8 * E * boxI(b)), shear = (WIND * H * H) / (4 * c * S);
  let total = 0; const modes = [];
  for (let n = 1; n <= terms; n++) {
    const k = ((n - 0.5) * Math.PI) / H, V = ((2 * WIND) / k) * (1 - (n % 2 ? 1 : -1) / (k * H)), x = k * L * Math.sqrt((E * t) / S);
    const f = x < 1e-2 ? (-4 * x * x) / 3 + (14 * x ** 4) / 45 : 1 - x * (coth(x) + Math.tanh(x)), w = V / (4 * S * f), turn = (V / (4 * S) - w) / L; // f = 1 − x(coth x + tanh x)
    total += turn / k; modes.push([k, x, w]);
  }
  const thin = (WIND * H ** 4) / (8 * E * Ithin), lag = Math.max(0, total - thin - shear);
  // stress in the ground storey (mean over its height) along the windward wall: u from −1 (corner) to 1 (corner)
  const M1 = (WIND / 2) * (H * H - H * STOREY + STOREY ** 2 / 3), ideal = (M1 * L) / Ithin;
  const face = (u) => { let s = 0; for (const [k, x, w] of modes) { const y = Math.abs(u); s += ((E * -w * Math.sin(k * STOREY)) / STOREY) * (x > 30 ? Math.exp(x * (y - 1)) : Math.cosh(x * y) / Math.cosh(x)); } return s; };
  const side = (u) => { let s = 0; for (const [k, x, w] of modes) s += ((E * -w * Math.sin(k * STOREY)) / STOREY) * (x > 30 ? Math.exp(x * (u - 1)) : Math.sinh(x * u) / Math.sinh(x)); return s; };
  return { t, c, S, bend, shear, lag, total: bend + shear + lag, ideal, face, side, M1, thinTotal: total, thin };
}
export const columns = (H) => { const bend = (WIND * H ** 4) / (8 * E * COLUMNS_I), shear = (WIND * H * H) / (2 * SHEAR * (5 / 6) * AREA); return { bend, shear, lag: 0, total: bend + shear }; };
export const swayShape = (z, H, part) => { const y = z / H; return part.bend * (y * y * (6 - 4 * y + y * y)) / 3 + (part.shear + part.lag) * (2 * y - y * y); };
// Unit cost index against storeys, read by us off Fig. 2 of Mufti & Bakht 2002 (after Khan), error about 0.05: exposed to wind and earthquake; insulated from them.
export const COST = [[10, 1], [20, 1.26], [30, 1.51], [40, 1.78], [50, 2.06], [60, 2.39], [70, 2.83], [80, 3.4], [90, 4.02], [100, 4.66]], CALM = [[10, 1], [100, 1.33]];

/* ── 7.3 ── x runs down from the top of panel 29. [x, half-width] in metres: Weidman & Pinelis 2004, Table 1, figures from the company that runs the tower. */
export const TOWER = [[0, 5], [11.28, 5], [17.113, 5.284], [23.278, 5.585], [29.795, 5.903], [36.683, 6.239], [43.963, 6.594], [51.658, 6.969], [59.791, 7.365], [68.387, 7.784], [77.473, 8.227], [87.076, 8.696], [97.076, 9.245], [107.076, 9.999], [117.576, 10.79], [128.076, 11.786], [138.676, 12.88], [149.376, 14.303], [160.676, 15.806], [165.576, 16.925], [175.576, 19.21], [185.776, 21.583], [196.776, 24.365], [207.776, 27.415], [218.776, 30.919], [225.776, 33.697], [236.776, 38.637], [247.776, 43.578], [258.776, 48.519], [269.776, 53.459]];
export const DEEP = 269.776, CAP = { high: 24, wide: 8 };
export const windAt = (law, x) => (law === 'even' ? 300 : 400 - (200 * x) / DEEP); // kg of force per square metre: Eiffel's two assumptions
// Wind push P (tonnes) on everything above each joint and its moment M (tonne metres) about the joint; `top` = [push, height above x = 0].
export function windAbove(points, law, top = [0, 0]) {
  let P = top[0], M = top[0] * top[1]; const out = [{ P, M }];
  for (let i = 1; i < points.length; i++) {
    const [x0, w0] = points[i - 1], [x1, w1] = points[i], h = x1 - x0, q = (u) => (2 * (w0 + (w1 - w0) * u) * windAt(law, x0 + h * u)) / 1000, [a, b, c] = [q(0), q(0.5), q(1)];
    M += P * h + (h * h * (a + 2 * b)) / 6; P += (h * (a + 4 * b + c)) / 6; out.push({ P, M }); // Simpson: exact for these cubics
  }
  return out;
}
export const capLoad = (law) => [(CAP.high * CAP.wide * windAt(law, 0)) / 1000, CAP.high / 2];
// At a cut: lean = dw/dx of the legs. The push acts `arm` above the cut, the tangents meet `meet` above it; the legs take arm/meet of it, the diagonals the rest.
export const cutAt = ({ P, M }, w, lean) => { const arm = P > 0 ? M / P : NaN, meet = lean > 0 ? w / lean : lean < 0 ? w / lean : Infinity; return { arm, meet, left: P > 0 ? 1 - (arm * lean) / w : NaN }; };
export function towerCuts(law, cap) {
  const F = windAbove(TOWER, law, cap ? capLoad(law) : [0, 0]), lean = (i) => (TOWER[i][1] - TOWER[i - 1][1]) / (TOWER[i][0] - TOWER[i - 1][0]);
  return TOWER.map(([x, w], i) => (i < 2 || i > 28 ? null : { x, w, lean: (lean(i) + lean(i + 1)) / 2, ...F[i], ...cutAt(F[i], w, (lean(i) + lean(i + 1)) / 2) }));
}
// Legs drawn by the reader: half-widths at STEPS + 1 equal steps.
export const STEPS = 120, HX = DEEP / STEPS, FOOT = 53.459, HOLD = [0, 20, 40, 60, 80, 100];
export const points = (w) => w.map((y, i) => [i * HX, y]);
export const straight = () => seq(0, FOOT, STEPS);
export const likeTower = () => seq(0, DEEP, STEPS, (x) => { const i = Math.max(1, TOWER.findIndex((p) => p[0] >= x - 1e-9)), [x0, a] = TOWER[i - 1], [x1, b] = TOWER[i]; return a + ((b - a) * (x - x0)) / (x1 - x0); });
export const leanAt = (w, i) => (i === 0 ? -3 * w[0] + 4 * w[1] - w[2] : i === STEPS ? 3 * w[i] - 4 * w[i - 1] + w[i - 2] : w[i + 1] - w[i - 1]) / (2 * HX);
export const drawnCuts = (w, law, push) => { const F = windAbove(points(w), law, [push, 0]); return w.map((y, i) => ({ x: i * HX, w: y, ...F[i], ...cutAt(F[i], y, leanAt(w, i)) })); };
export const momentCurve = (w, law, push) => { const F = windAbove(points(w), law, [push, 0]), m = F[STEPS].M; return F.map((f) => (FOOT * f.M) / m); };
export const pull = (w, i, d) => w.map((y, j) => { const u = Math.abs(j - i) / 20; return u < 1 && j < STEPS ? clamp(y + d * Math.cos((Math.PI * u) / 2) ** 2, 0, 60) : y; });

export const JUDGED = 0.2; // metres of half-width: narrower legs are not judged

// Laws laid through the logarithms of the half-widths by least squares. The two pieces share three joints, which gives back the published constants.
export function expFit(pts) {
  const n = pts.length, ys = pts.map((p) => Math.log(p[1])), mx = pts.reduce((a, p) => a + p[0], 0) / n, my = ys.reduce((a, y) => a + y, 0) / n;
  const g = pts.reduce((a, p, i) => a + (p[0] - mx) * (ys[i] - my), 0) / pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0), A = Math.exp(my - g * mx);
  const bad = pts.reduce((a, p, i) => a + (ys[i] - Math.log(A) - g * p[0]) ** 2, 0); return { A, g, r2: 1 - bad / ys.reduce((a, y) => a + (y - my) ** 2, 0) };
}
// w = C (x + x0)^m with m fixed (1: straight legs, 1/2: weight against wind); C and x0 are fitted.
export function powerFit(m) {
  const score = (x0) => { const r = TOWER.map(([x, w]) => Math.log(w) - m * Math.log(x + x0)), a = r.reduce((s, y) => s + y, 0) / r.length; return [r.reduce((s, y) => s + (y - a) ** 2, 0), Math.exp(a)]; };
  let a = Math.log(1e-3), b = Math.log(1e4); const g = (Math.sqrt(5) - 1) / 2; let best = a; for (const u of seq(a, b, 400)) if (score(Math.exp(u))[0] < score(Math.exp(best))[0]) best = u; [a, b] = [best - 0.05, best + 0.05];
  for (let i = 0; i < 60; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (score(Math.exp(c))[0] < score(Math.exp(d))[0]) b = d; else a = c; } const x0 = Math.exp((a + b) / 2); return { x0, C: score(x0)[1] };
}
export function profileFit(law, s = 17) {
  if (law === 'two') { const up = expFit(TOWER.slice(0, s + 2)), low = expFit(TOWER.slice(s - 1)), edge = (TOWER[s - 1][0] + TOWER[s][0]) / 2, cross = Math.log(up.A / low.A) / (low.g - up.g); return { up, low, edge, cross, f: (x) => (x < edge ? up.A * Math.exp(up.g * x) : low.A * Math.exp(low.g * x)) }; }
  if (law === 'one') { const one = expFit(TOWER); return { one, f: (x) => one.A * Math.exp(one.g * x) }; }
  const m = law === 'root' ? 0.5 : 1, q = powerFit(m); return { ...q, f: (x) => q.C * (x + q.x0) ** m };
}
export const misses = (f) => TOWER.map(([x, w]) => 100 * (f(x) / w - 1)); // percent: how much the law is wider than the tower
export const rms = (list) => Math.sqrt(list.reduce((a, x) => a + x * x, 0) / list.length);
