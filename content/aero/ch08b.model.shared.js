// Models for AERO 8.4 (staging), 8.5 (optimal staging) and 8.6 (the gravity turn). Pure functions, no drawing. Speeds in m/s, masses in kg, angles in radians unless a name says otherwise.
export const G0 = 9.80665, DEG = 180 / Math.PI, sum = (list) => list.reduce((a, b) => a + b, 0);

/* ── 8.4 ── */
/** Similar stages: n stages, each with structure share e = structure/(structure + propellant), same exhaust speed c, same payload share P^(1/n). Start mass 1. */
export const stageSpeed = (n, c, e, P) => n * c * Math.log(1 / (e + (1 - e) * P ** (1 / n)));
export const oneTank = (c, e, P) => c * Math.log(1 / (e + (1 - e) * P));
export const ceiling = (c, e, P) => c * (1 - e) * Math.log(1 / P);
/** Largest payload share for a needed speed; 0 when the structure alone is too heavy. */
export const payloadShare = (n, c, e, dv) => Math.max(0, (Math.exp(-dv / (n * c)) - e) / (1 - e)) ** n;
export const payloadCeiling = (c, e, dv) => Math.exp(-dv / (c * (1 - e)));
/** Structure share when every stage added makes all structure heavier by the share x of the one-stage value. */
export const heavier = (e, x, n) => Math.min(0.95, e * (1 + x * (n - 1)));
/** The stack of n similar stages: lowest stage first, masses for a start mass of 1. */
export function stack(n, e, P) {
  const q = P ** (1 / n), out = []; let m = 1;
  for (let i = 0; i < n; i++) { const own = m * (1 - q); out.push({ start: m, dry: own * e, fuel: own * (1 - e) }); m *= q; }
  return out;
}
/** The flight after u stages' worth of propellant (0…n; 1.5 = the second stage half empty). drop: empty stages fall off at once, except the last. */
export function burn(list, c, u, drop) {
  let m = 1, v = 0; const n = list.length, state = list.map((s) => ({ ...s, gone: false, empty: false }));
  for (let i = 0; i < n && u > i; i++) { const s = state[i], k = Math.min(1, u - i), use = k * s.fuel; v += c * Math.log(m / (m - use)); m -= use; s.fuel -= use; if (k < 1) break; s.fuel = 0; s.empty = true; if (drop && i < n - 1) { m -= s.dry; s.gone = true; } }
  return { v, m, state };
}
/** Tsiolkovsky's train of 1929: n identical rockets in a row, each with fuel three times its dry mass; the front one pulls, then leaves. Speed in units of the exhaust speed. */
export const train = (n) => { let v = 0; for (let k = n; k >= 1; k--) v += Math.log((4 * k) / (4 * k - 3)); return v; };

/** Apollo 11: speed added by each stage when dead mass is kept or dropped. d = data of ch08b.data.shared.js. */
export function apollo(d, dropFirst, dropSecond) {
  const a = dropFirst ? 0 : d.S1[1] - d.S2.ignition, b = dropSecond ? 0 : d.S2.end - d.S3.ignition; let m = d.S2.start + a, v = 0;
  // second stage: propellant burned between the two parts that fall off during the burn
  for (const [fuel, off] of d.S2.steps) { v += d.c[1] * Math.log(m / (m - fuel)); m -= fuel + off; }
  const x = a + b, last = d.S3.burns.map(([p, q]) => d.c[2] * Math.log((p + x) / (q + x)));
  return { v: [d.c[0] * Math.log(d.S1[0] / d.S1[1]), v, sum(last)], dead: x };
}

/* ── 8.5 ── */
/** A stage is {c, e}. Payload share of a stage that adds v; negative = no such stage. */
export const pass = (s, v) => (Math.exp(-v / s.c) - s.e) / (1 - s.e);
export const reach = (stages) => sum(stages.map((s) => s.c * Math.log(1 / s.e)));
/** Payload share of the whole rocket; 0 if any stage cannot do its part. */
export const payload = (stages, vs) => { let p = 1; for (let i = 0; i < stages.length; i++) { const q = pass(stages[i], vs[i]); if (!(q > 0)) return 0; p *= q; } return p; };
/** d ln(share)/dv of one stage, per m/s: negative, and falling as v grows. */
export const slope = (s, v) => -1 / (s.c * (1 - s.e * Math.exp(v / s.c)));
/** Speed of a stage at the multiplier a < 0 (the Lagrange formula, no sign condition). */
export const speedAt = (s, a) => s.c * Math.log((1 + 1 / (a * s.c)) / s.e);
/** Solves sum v_i = dv for the multiplier. inside: keep v_i ≥ 0 by leaving stages out. null when no stack reaches dv. */
export function best(stages, dv, inside = true) {
  if (dv >= reach(stages) - 1e-6) return null; const f = (l) => stages.map((s) => { if (inside && l <= 1 / (s.c * (1 - s.e))) return 0; const u = 1 - 1 / (l * s.c); return u > 0 ? speedAt(s, -l) : -Infinity; });
  let lo = inside ? 1e-7 : Math.max(...stages.map((s) => 1 / s.c)), hi = 1; if (dv <= 0) hi = lo; for (let i = 0; i < 200; i++) { const mid = Math.sqrt(lo * hi); if (sum(f(mid)) < dv) lo = mid; else hi = mid; }
  const v = f(hi); return { v, a: -hi, P: payload(stages, v) };
}
/** Plain search on a grid of the given step, no formula used. Two or three stages. */
export function search(stages, dv, step) {
  let P = -1, v = null, tried = 0; const n = Math.floor(dv / step + 1e-9);
  if (stages.length === 2) { for (let i = 0; i <= n; i++) { const t = [i * step, dv - i * step], p = payload(stages, t); tried++; if (p > P) { P = p; v = t; } } } else for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const t = [i * step, j * step, dv - (i + j) * step], p = payload(stages, t); tried++; if (p > P) { P = p; v = t; } }
  return { P, v, tried };
}
/** Masses of the stack for a start mass of 1, lowest stage first; null when no such rocket exists. */
export function masses(stages, vs) {
  let m = 1; const out = []; for (let i = 0; i < stages.length; i++) { const q = pass(stages[i], vs[i]); if (!(q > 0)) return null; const own = m * (1 - q); out.push({ dry: own * stages[i].e, fuel: own * (1 - stages[i].e) }); m *= q; }
  return { list: out, payload: m };
}

/* ── 8.6 ── */
export const EARTH = { mu: 398600.4418e9, R: 6371e3 };
/** The toy rocket. Thrust/weight tw at each ignition, in units of G0. */
export const TOY = { first: { start: 500e3, fuel: 375e3, dry: 25e3, c: 2900, tw: 1.4 }, second: { start: 100e3, fuel: 84e3, dry: 6e3, c: 3400 }, payload: 10e3, CdA: 3.23, rho0: 1.225, H: 7200, kickAt: 100 };
export const toyIdeal = sum([TOY.first, TOY.second].map((s) => s.c * Math.log(s.start / (s.start - s.fuel))));
/** Orbit from position and velocity (x along the ground at the start, y up from the centre). */
export function orbit(x, y, u, w) {
  const { mu, R } = EARTH, r = Math.hypot(x, y), E = (u * u + w * w) / 2 - mu / r, h = x * w - y * u, e = Math.sqrt(Math.max(0, 1 + (2 * E * h * h) / (mu * mu))), p = (h * h) / mu, a = -mu / (2 * E);
  return { E, e, p, low: p / (1 + e) - R, high: E < 0 ? a * (1 + e) - R : Infinity };
}
/** One Runge–Kutta step of the state [x, y, u, w, m] with thrust F along the velocity (straight up before the kick); also returns the gravity and drag losses of the step. */
function step(s, h, F, md, kicked) {
  const { mu, R } = EARTH, T = TOY, f = (x, y, u, w, m) => { const r = Math.hypot(x, y), v = Math.hypot(u, w), g = mu / (r * r), D = 0.5 * T.rho0 * Math.exp(-(r - R) / T.H) * v * v * T.CdA, a = (F - D) / m; return [u, w, a * (kicked ? u / v : 0) - (g * x) / r, a * (kicked ? w / v : 1) - (g * y) / r, v > 0 ? (g * (u * x + w * y)) / (r * v) : g, D / m]; };
  const [x, y, u, w, m] = s, k = h / 2, a = f(x, y, u, w, m), b = f(x + k * a[0], y + k * a[1], u + k * a[2], w + k * a[3], m - md * k), c = f(x + k * b[0], y + k * b[1], u + k * b[2], w + k * b[3], m - md * k), d = f(x + h * c[0], y + h * c[1], u + h * c[2], w + h * c[3], m - md * h), q = (i) => (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i]);
  return [x + q(0), y + q(1), u + q(2), w + q(3), m - md * h, q(4), q(5)];
}
/** What a reader needs to know of one moment: height, speed, angle above the local horizontal, orbit after cutoff there. */
export function moment(s) { const [x, y, u, w, m] = s, r = Math.hypot(x, y), v = Math.hypot(u, w); return { x, y, u, w, m, v, h: r - EARTH.R, s: EARTH.R * Math.atan2(x, y), g: v > 0 ? Math.asin(Math.max(-1, Math.min(1, (u * x + w * y) / (r * v)))) * DEG : 90, ...orbit(x, y, u, w) }; }
/** Flies the toy rocket: straight up to the speed kickAt, velocity turned at once by kick (degrees), then thrust along the velocity until all propellant is burned or the ground is reached. rows: one state every dt seconds. */
export function fly(kick, tw2, kickAt = TOY.kickAt, dt = 1) {
  const T = TOY, rows = []; let s = [0, EARTH.R, 0, 0, T.first.start], t = 0, kicked = false, gLoss = 0, dLoss = 0, sep = null;
  const put = (n, h, part, b) => { s = n.slice(0, 5); gLoss += n[5]; dLoss += n[6]; t += h; rows.push({ t, part, b, s, gLoss, dLoss }); };
  rows.push({ t, part: 1, b: 0, s, gLoss, dLoss });
  for (const [i, q] of [T.first, T.second].entries()) {
    const F = (i ? tw2 : q.tw) * q.start * G0, md = F / q.c, end = q.fuel / md; let done = 0; if (i) { s = [...s.slice(0, 4), q.start]; sep = t; }
    while (done < end - 1e-9) {
      let h = Math.min(dt, end - done), n = step(s, h, F, md, kicked);
      if (!kicked && n[3] >= kickAt) { let a = 0, b = h; for (let k = 0; k < 45; k++) { const c = (a + b) / 2; if (step(s, c, F, md, false)[3] < kickAt) a = c; else b = c; } h = b; n = step(s, h, F, md, false); done += h; n[2] = n[3] * Math.sin(kick / DEG); n[3] *= Math.cos(kick / DEG); kicked = true; put(n, h, i + 1, done / end); continue; }
      done += h; put(n, h, i + 1, done / end); if (Math.hypot(s[0], s[1]) < EARTH.R) return { rows, sep, ground: true };
    }
  }
  return { rows, sep, ground: false };
}
/** State when the share b of the second stage's propellant is burned (straight lines between the steps, 1 s apart or less). null when the rocket is on the ground before. */
export function cutAt(f, b) {
  const list = f.rows, late = (r) => r.part === 2 && r.b >= b - 1e-12; if (!late(list.at(-1))) return null; let lo = 0, i = list.length - 1; while (i - lo > 1) { const k = (lo + i) >> 1; if (late(list[k])) i = k; else lo = k; } const q = list[i], p = list[i - 1]; if (p.part === 1 || Math.abs(q.b - b) < 1e-12) return { ...q };
  const k = (b - p.b) / (q.b - p.b), mix = (a, c) => a + k * (c - a); return { t: mix(p.t, q.t), part: 2, b, s: p.s.map((a, j) => mix(a, q.s[j])), gLoss: mix(p.gLoss, q.gLoss), dLoss: mix(p.dLoss, q.dLoss) };
}
export const SAFE = 100e3, LOW = 500e3;
/** What becomes of the rocket after cutoff: 'orbit' when the lowest point of the free path is above 100 km, else 'high' (still climbing) or 'low' (already level or sinking). */
export const fate = (o) => (!o ? 'crash' : o.low > SAFE && o.h > SAFE && o.high < Infinity ? 'orbit' : o.low > SAFE && o.high === Infinity ? 'escape' : o.g > 0 ? 'high' : 'low');

/** Free fall after cutoff: points of the path until it meets the ground, or once round. */
export function coast(o, n = 240) {
  const { mu, R } = EARTH, r0 = Math.hypot(o.x, o.y), th = Math.atan2(o.x, o.y), rise = (o.u * o.x + o.w * o.y) / r0; if (o.e > 1 - 1e-9 || o.p < 1) return [[o.x, o.y], [o.x * ((R + o.high) / r0), o.y * ((R + o.high) / r0)], [(o.x * R) / r0, (o.y * R) / r0]];
  const f0 = Math.atan2(Math.sqrt(o.p / mu) * rise, o.p / r0 - 1), out = []; for (let i = 0; i <= n; i++) { const q = (2 * Math.PI * i) / n, r = o.p / (1 + o.e * Math.cos(f0 + q)); if (i && r < R) { out.push([R * Math.sin(th + q), R * Math.cos(th + q)]); break; } out.push([r * Math.sin(th + q), r * Math.cos(th + q)]); } return out;
}
/** Fate for every kick (columns, step dk) and cutoff (rows): runs [from, to, fate] of kicks for each row. Between computed kicks, orbit heights lie on straight lines. */
export function chart(tw2, kickAt, cuts, top = 10, dt = 4) {
  const dk = kickAt < 80 ? 0.05 : 0.1, n = Math.round(top / dk), flights = []; for (let i = 0; i <= n; i++) { const q = fly(i * dk, tw2, kickAt, dt); flights.push(q); if (q.ground && q.sep === null) break; } const FINE = 4; // a larger kick than one that hits the ground during the first stage does so too
  return cuts.map((c) => { const o = flights.map((q) => { const r = cutAt(q, c); return r && moment(r.s); }), runs = []; let last = null;
    for (let i = 0; i < n * FINE; i++) { const k = (i + 0.5) / FINE, a = o[Math.floor(k)], b = o[Math.floor(k) + 1], z = k % 1, mix = (g) => g(a) + z * (g(b) - g(a)); let f = 'crash'; if (a && b) f = fate({ low: mix((q) => q.low), high: mix((q) => q.high), h: mix((q) => q.h), g: mix((q) => q.g) }); if (f === 'crash') f = 'low'; if (f === 'orbit' && mix((q) => q.high) < LOW) f = 'round'; if (f !== last) { runs.push([(i * dk) / FINE, 0, f]); last = f; } runs.at(-1)[1] = ((i + 1) * dk) / FINE; }
    return runs; });
}

/** Constant thrust acceleration n·g on a flat Earth without air, gravity turn started with speed v0 and tilt (degrees from the vertical). */
export const family = {
  C: (v0, tilt, n) => { const G = Math.tan(tilt / DEG / 2); return v0 / (G ** (n - 1) * (1 + G * G)); },
  at: (C, n, G) => ({ v: C * G ** (n - 1) * (1 + G * G), g: 90 - 2 * Math.atan(G) * DEG, h: ((C * C) / G0) * (G ** (2 * n - 2) / (2 * n - 2) - G ** (2 * n + 2) / (2 * n + 2)), x: ((2 * C * C) / G0) * (G ** (2 * n - 1) / (2 * n - 1) + G ** (2 * n + 1) / (2 * n + 1)), t: (C / G0) * (G ** (n - 1) / (n - 1) + G ** (n + 1) / (n + 1)) }),
  height: (v, n) => (v * v) / (4 * G0 * (n * n - 1)), loss: (n) => 1 / (n * n - 1), time: (v, n) => (v / (2 * G0)) * (1 / (n - 1) + 1 / (n + 1)),
  /** Tilt that a rocket with speed v0 needs so that it is level at speed v (bisection in log tilt). */
  tilt: (v0, v, n) => { let a = Math.log(1e-14), b = 0; for (let i = 0; i < 200; i++) { const c = (a + b) / 2, G = Math.exp(c); if (v0 / (G ** (n - 1) * (1 + G * G)) > v / 2) a = c; else b = c; } return 2 * Math.atan(Math.exp((a + b) / 2)) * DEG; },
};
/** The same turn step by step from the laws of motion. round: gravity falls with height and the ground curves away. Ends when level, at the speed limit or after 3,000 s. */
export function turn(v0, tilt, n, round = false, dt = 0.25) {
  const { mu, R } = EARTH, a = n * G0, f = ([v, b, h]) => { const r = R + h, g = round ? (G0 * R * R) / (r * r) : G0; return [a - g * Math.cos(b), ((g - (round ? (v * v) / r : 0)) * Math.sin(b)) / v, v * Math.cos(b), (v * Math.sin(b) * (round ? R / r : 1))]; };
  let s = [v0, tilt / DEG, 0, 0], t = 0; const rows = [[t, ...s]], go = (s, h) => { const p = f(s), q = f(s.map((x, i) => x + (h / 2) * p[i])), w = f(s.map((x, i) => x + (h / 2) * q[i])), z = f(s.map((x, i) => x + h * w[i])); return s.map((x, i) => x + (h / 6) * (p[i] + 2 * q[i] + 2 * w[i] + z[i])); };
  while (t < 3000 && s[0] < 11000) { let h = dt, k = go(s, h); if (k[1] >= Math.PI / 2) { let lo = 0, hi = h; for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; if (go(s, c)[1] < Math.PI / 2) lo = c; else hi = c; } s = go(s, hi); t += hi; rows.push([t, ...s]); return { rows, level: true, v: s[0], h: s[2], x: s[3], t, loss: a * t - (s[0] - v0) }; } s = k; t += h; rows.push([t, ...s]); }
  return { rows, level: false, v: s[0], h: s[2], x: s[3], t, tilt: s[1] * DEG, loss: a * t - (s[0] - v0) };
}
