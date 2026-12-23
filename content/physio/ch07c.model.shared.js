// Models for PHYSIO 7.9-7.12: the countercurrent multiplier, the vasopressin-water chain,
// tubuloglomerular feedback with a delay, and a switchable autoregulation model.
// Every function here is pure; the tests in tests/wave-physio7c.test.mjs check them against published values.

/* ───────────────────────── 7.9 the multiplier ───────────────────────── */

export const PLASMA = 300; // mOsm/kg, the inflow from the cortex

/** The textbook discrete multiplier: pump a fixed single effect `delta` between the limbs, then shift the
 *  fluid by one compartment, `cycles` times. `n` compartments per limb. Returns both limbs and the
 *  interstitium, which here equals the descending limb. Steady state is PLASMA + delta*(n-1) (exactly).
 *  `outflow` is the fluid that left the loop on the last turn, which is `inflow` again once it has converged. */
export function discrete(n, delta, cycles, inflow = PLASMA) {
  const d = new Float64Array(n).fill(inflow), a = new Float64Array(n).fill(inflow);
  let left = inflow;
  for (let c = 0; c < cycles; c++) {
    for (let i = 0; i < n; i++) { const m = (d[i] + a[i]) / 2; d[i] = m + delta / 2; a[i] = m - delta / 2; } // pump
    const od = Float64Array.from(d), oa = Float64Array.from(a);                                             // then flow, all at once
    for (let i = 1; i < n; i++) d[i] = od[i - 1];
    for (let i = 0; i < n - 1; i++) a[i] = oa[i + 1];
    a[n - 1] = od[n - 1]; d[0] = inflow; left = oa[0];                                                                    // the bend, and new fluid
  }
  return { d, a, papillary: d[n - 1], outflow: left };
}
export const discreteSteady = (n, delta, inflow = PLASMA) => inflow + delta * (n - 1);
/** The tip after 0, 1, 2 ... turns, thinned to about `points` rows [turn, tip]; the last row is the last turn. */
export function discreteTrace(n, delta, cycles, points = 240, inflow = PLASMA) {
  let d = new Float64Array(n).fill(inflow), a = new Float64Array(n).fill(inflow), d2 = new Float64Array(n), a2 = new Float64Array(n);
  const every = Math.max(1, Math.ceil(cycles / points)), rows = [[0, inflow]];
  for (let c = 1; c <= cycles; c++) {
    for (let i = 0; i < n; i++) { const m = (d[i] + a[i]) / 2; if (i < n - 1) d2[i + 1] = m + delta / 2; else a2[n - 1] = m + delta / 2; if (i > 0) a2[i - 1] = m - delta / 2; }
    d2[0] = inflow; [d, d2] = [d2, d]; [a, a2] = [a2, a];
    if (c % every === 0 || c === cycles) rows.push([c, d[n - 1]]);
  }
  return rows;
}

/** The same loop in continuous time, with a pump rate and a flow rate instead of pump-and-shift turns.
 *  n levels per limb, each holding `vol` nL. The pump moves salt from the ascending into the descending
 *  limb at up to `pump` (mOsm/kg x nL per second per level) and stops at the single effect `delta`; flow
 *  `q` (nL/min) carries fluid down, round the bend and up. No water crosses the walls.
 *  Steady state, exactly: every level adds the same step, delta or pump/flow, whichever is smaller. */
export const stepPerLevel = (delta, pump, q) => Math.min(delta, pump / (q / 60));
export const flowSteady = (n, delta, pump, q, inflow = PLASMA) => inflow + n * stepPerLevel(delta, pump, q);
/** March to steady state. Flow first, then pump: in that order the exact steady state is a fixed point at any
 *  time step. Runs until the tip has made 99% of its climb (`settled`, seconds), then a quarter longer, or for
 *  `seconds` if given. The returned budget, inflow - outflow - stored, must be 0 to rounding. */
export function flowRun({ n = 12, delta = 200, pump = 30, q = 6, vol = 0.5, inflow = PLASMA, seconds = 0, fraction = 0.1 } = {}) {
  let d = new Float64Array(n).fill(inflow), a = new Float64Array(n).fill(inflow), d2 = new Float64Array(n), a2 = new Float64Array(n);
  const qs = q / 60, step = (fraction * vol) / qs, goal = inflow + 0.99 * (flowSteady(n, delta, pump, q, inflow) - inflow);
  let inSalt = 0, outSalt = 0, t = 0, settled = null, trace = [[0, inflow]], every = 1;
  for (let k = 1; k < 2e6; k++) {
    outSalt += qs * step * a[0]; inSalt += qs * step * inflow;
    for (let i = 0; i < n; i++) { d2[i] = d[i] + fraction * ((i ? d[i - 1] : inflow) - d[i]); a2[i] = a[i] + fraction * ((i < n - 1 ? a[i + 1] : d[n - 1]) - a[i]); }
    for (let i = 0; i < n; i++) { const move = Math.max(0, Math.min((pump * step) / vol, (delta - (d2[i] - a2[i])) / 2)); d2[i] += move; a2[i] -= move; }
    [d, d2] = [d2, d]; [a, a2] = [a2, a]; t = k * step;
    if (k % every === 0) { trace.push([t, d[n - 1]]); if (trace.length > 480) { trace = trace.filter((_, i) => i % 2 === 0); every *= 2; } }
    if (settled === null && d[n - 1] >= goal) settled = t;
    if (seconds ? t >= seconds : settled !== null && t >= 1.25 * settled) break;
  }
  trace.push([t, d[n - 1]]);
  const stored = vol * (d.reduce((x, y) => x + y, 0) + a.reduce((x, y) => x + y, 0) - 2 * n * inflow);
  return { d, a, papillary: d[n - 1], outflow: a[0], inSalt, outSalt, stored, budget: inSalt - outSalt - stored, trace, seconds: t, settled };
}

/** Published allometries for maximum urine concentration. */
export const garland = (massKg) => 10 ** (3.29 - 0.301 * Math.log10(massKg));           // Al-kahtani et al. 2004, r² = 0.493
export const garlandRMT = (massKg) => 10 ** (0.663 - 0.185 * Math.log10(massKg));       // the same paper's RMT allometry
export const rocha = (massKg, aridity) => 10 ** (3.632 - 0.373 * aridity - 0.092 * Math.log10(massKg)); // Rocha et al. 2021 PGLS

/* ───────────────────────── 7.10 vasopressin and water ───────────────────────── */

export const AVP = { slope: 0.38, intercept: 280, r: 0.52, n: 87 };     // Robertson et al. 1973, p. 2344
export const URINE = { slope: 250, intercept: 0.25, r: 0.77, n: 23 };   // the same paper, p. 2345
export const CEILING = 1200, FLOOR = 50;                                // human maximum and minimum urine osmolality
export const avpOf = (posm) => Math.max(0, AVP.slope * (posm - AVP.intercept));
/** Robertson's effector regression, held inside the range in which it was measured. */
export const uosmOf = (avp) => Math.min(CEILING, Math.max(FLOOR, URINE.slope * (avp - URINE.intercept)));
export const avpForMax = URINE.intercept + CEILING / URINE.slope;        // where the regression reaches the ceiling: 5.05 pg/mL
/** Osmolar and free-water clearance. V in mL/min, osmolalities in mOsm/kg. */
export function clearance(V, uosm, posm) { const cosm = (uosm * V) / posm; return { cosm, free: V - cosm }; }
/** Urine volume (L/day) needed to excrete `load` mosmol/day at this urine osmolality. */
export const volumeFor = (load, uosm) => load / uosm;

/* ───────────────────────── 7.11 tubuloglomerular feedback ───────────────────────── */

// Layton (2010) Math Biosci 228:185-194, Table 1, in the paper's own nondimensional form (rigid-limb limit).
export const TGF = { vmax: 1.6565, km: 0.2545, kappa: 0.4712, co: 275, ce1: 150, a3: 2, transit: 15.708, length: 0.5, radius: 10, flow: 6 };
const A1 = (1 - TGF.ce1 / TGF.co) / (1 - Math.exp(-TGF.a3)), A2 = 1 - A1;
export const ce = (x) => A1 * Math.exp(-TGF.a3 * x) + A2;
/** Steady chloride profile along the thick ascending limb at relative flow q, on a grid of `n` intervals. */
export function talSteady(q = 1, n = 400) {
  const c = new Float64Array(n + 1); c[0] = 1; const h = 1 / n;
  const f = (x, y) => -(TGF.vmax * y / (TGF.km + y) + TGF.kappa * (y - ce(x))) / q;
  for (let i = 0; i < n; i++) {
    const x = i * h, y = c[i];
    const k1 = f(x, y), k2 = f(x + h / 2, y + (h / 2) * k1), k3 = f(x + h / 2, y + (h / 2) * k2), k4 = f(x + h, y + h * k3);
    c[i + 1] = Math.max(1e-9, y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4));
  }
  return c;
}
/** C_SS'(1): the slope of the steady profile at the macula densa, which sets the gain. */
export function slopeAtMD(n = 400) { const c = talSteady(1, n); return (c[n] - c[n - 1]) * n; }
/** Transit time T_o = pi R^2 L / Q (seconds) from the dimensional parameters. */
export const transitTime = (radiusUm = TGF.radius, lengthCm = TGF.length, flowNl = TGF.flow) =>
  (Math.PI * (radiusUm * 1e-4) ** 2 * lengthCm) / ((flowNl * 1e-6) / 60);
/** The published frequency formula f_n ≈ n / (t_o (1 + 2 tau)), tau nondimensional, in mHz. */
export const modeFrequency = (nMode, tauNd, to = TGF.transit) => (1000 * nMode) / (to * (1 + 2 * tauNd));

const CE = Float64Array.from({ length: 2050 }, (_, i) => ce(i / 1024)); // tabulated: the runs below call it a few hundred thousand times
const ceAt = (x) => { const u = x * 1024, i = u | 0; return CE[i] + (u - i) * (CE[i + 1] - CE[i]); };
const sink = (x, y) => (TGF.vmax * y) / (TGF.km + y) + TGF.kappa * (y - ceAt(x));

/** The rigid-limb feedback loop for one or more nephrons, solved along the moving fluid (method of
 *  characteristics). In a rigid tube fluid moves as slugs: a parcel enters at x = 0 with C = 1, is carried by the
 *  flow of its own nephron and loses chloride on the way. Each time step releases one parcel, moves all of them
 *  exactly and integrates their loss by the midpoint rule, so nothing is smeared between neighbours. The macula densa reads the parcels on
 *  either side of x = 1. `gains` are the paper's rigid-limb gains gamma = -K1 K2 C_SS'(1), `delays` in seconds;
 *  `coupling` adds that share of the other nephron's response. A kick starts it: inflow 10% up for 2 s. */
export function tgfSystem({ gains = [3.5], delays = [3.5], coupling = 0, seconds = 400, perTransit = 50, k1 = 0.2, kick = 0.1, kickSeconds = 2 } = {}) {
  const m = gains.length, dt = 1 / perTransit, steps = Math.round((seconds / TGF.transit) * perTransit), cap = 4 * perTransit;
  const slope = Math.abs(slopeAtMD(400)), k2 = gains.map((g) => g / (k1 * slope)), lag = delays.map((s) => s / TGF.transit / dt);
  const advance = (x, y, q) => { const mid = y - 0.5 * dt * sink(x, y); return Math.max(1e-9, y - dt * sink(x + 0.5 * dt * q, mid)); };
  const start = [1]; for (let i = 0; i < perTransit; i++) start.push(advance(i * dt, start[i], 1)); // the steady profile, by the same rule
  const cop = start[perTransit];
  // ring buffers: parcels head..tail, oldest (furthest along) first
  const X = gains.map(() => new Float64Array(cap)), C = gains.map(() => new Float64Array(cap)), head = gains.map(() => 0);
  for (let j = 0; j < m; j++) for (let i = 0; i <= perTransit; i++) { X[j][i] = 1 - i * dt; C[j][i] = start[perTransit - i]; }
  let tail = perTransit; // index of the parcel now at x = 0, the same for every nephron
  const md = gains.map(() => new Float64Array(steps + 1).fill(cop)), flow = gains.map(() => new Float64Array(steps + 1).fill(1)), own = new Float64Array(m);
  for (let k = 0; k < steps; k++) {
    for (let j = 0; j < m; j++) { // the reading one delay before the middle of this step
      const u = k + 0.5 - lag[j]; let past = cop;
      if (u > 0) { const i = Math.min(k - 1, Math.floor(u)); past = i < 0 ? cop : md[j][i] + (u - i) * (md[j][i + 1] - md[j][i]); }
      own[j] = Math.tanh(k2[j] * (cop - past));
    }
    const push = kick * Math.max(0, Math.min(1, kickSeconds / TGF.transit / dt - k));
    for (let j = 0; j < m; j++) {
      const q = 1 + push + k1 * (own[j] + (m > 1 ? coupling * own[1 - j] : 0)), x = X[j], c = C[j];
      for (let p = head[j]; p <= tail; p++) { const i = p % cap; c[i] = advance(x[i], c[i], q); x[i] += q * dt; }
      x[(tail + 1) % cap] = 0; c[(tail + 1) % cap] = 1;
      while (x[(head[j] + 1) % cap] >= 1) head[j]++;
      const a = head[j] % cap, b = (head[j] + 1) % cap, w = (1 - x[b]) / (x[a] - x[b]);
      md[j][k + 1] = c[b] + w * (c[a] - c[b]); flow[j][k + 1] = q;
    }
    tail++;
  }
  const step = dt * TGF.transit, t = Float64Array.from({ length: steps + 1 }, (_, k) => k * step);
  return { t, md: md.map((y) => y.map((c) => c * TGF.co)), flow, operating: cop * TGF.co, seconds, step };
}
/** Where the steady state loses stability, from the linearised loop: 1 = -gamma e^(-lambda tau) * integral of
 *  e^(-lambda(1-x)) G(x) over the limb, Layton (2010) eq. (40), with lambda = i omega. Returns the lowest gain
 *  over all frequencies and the frequency (mHz) it starts at. No simulation is involved. */
const linear = (() => { let w; return () => { if (w) return w; const N = 100, c = talSteady(1, N), g = new Float64Array(N + 1); let damp = 0; const s = (i) => sink(i / N, c[i]), sy = (i) => (TGF.vmax * TGF.km) / (TGF.km + c[i]) ** 2 + TGF.kappa;
  for (let i = N; i >= 0; i--) { if (i < N) damp += (sy(i) + sy(i + 1)) / (2 * N); g[i] = ((s(i) / s(N)) * Math.exp(-damp) * (i === 0 || i === N ? 1 : i % 2 ? 4 : 2)) / (3 * N); } return (w = g); }; })();
export function criticalGain(tauSeconds) {
  const g = linear(), N = g.length - 1, tau = tauSeconds / TGF.transit, dw = 0.1;
  const at = (w) => { let re = 0, im = 0; for (let i = 0; i <= N; i++) { const a = w * (tau + 1 - i / N); re += g[i] * Math.cos(a); im -= g[i] * Math.sin(a); } return [re, im]; };
  let best = { gain: Infinity, mHz: 0 }, last = at(1);
  for (let w = 1 + dw; w < 30; w += dw) {
    const now = at(w);
    if (last[1] * now[1] <= 0 && now[0] < 0) { const f = last[1] / (last[1] - now[1]), gain = -1 / (last[0] + f * (now[0] - last[0])); if (gain < best.gain) best = { gain, mHz: (1000 * (w - dw + f * dw)) / (2 * Math.PI * TGF.transit) }; }
    last = now;
  }
  return best;
}
/** Peak-to-peak amplitude and period of the last part of a trace (period from zero crossings of the mean). */
export function rhythm(t, y, from = 0.6) {
  const i0 = Math.floor(y.length * from), tail = y.slice(i0);
  let lo = Infinity, hi = -Infinity; for (const q of tail) { if (q < lo) lo = q; if (q > hi) hi = q; }
  const mean = tail.reduce((s, q) => s + q, 0) / tail.length, amp = (hi - lo) / 2;
  const cross = []; for (let i = i0 + 1; i < y.length; i++) if (y[i - 1] <= mean && y[i] > mean) cross.push(t[i - 1] + ((t[i] - t[i - 1]) * (mean - y[i - 1])) / (y[i] - y[i - 1]));
  const period = cross.length > 1 ? (cross[cross.length - 1] - cross[0]) / (cross.length - 1) : null;
  return { amp, mean, period, perMinute: period ? 60 / period : null };
}

/** One run of 800 s after the kick, judged by the last 160 s. `alive`: the swing there is still above 0.1 mM. */
export const ALIVE = 0.1;
export function tgfOne({ gain = 3.5, tauSeconds = 3.5, seconds = 800, perTransit = 40 } = {}) {
  const r = tgfSystem({ gains: [gain], delays: [tauSeconds], seconds, perTransit }), late = rhythm(r.t, r.md[0], 0.8), alive = late.amp > ALIVE;
  return { t: r.t, md: r.md[0], flow: r.flow[0], operating: r.operating, seconds, amp: late.amp, mean: late.mean, alive, period: alive ? late.period : null, perMinute: alive ? late.perMinute : null };
}

/* ───────────────────────── 7.12 autoregulation ───────────────────────── */

/** The resistance response after a pressure step, put together from measured parts (Just et al. 2009): the first
 *  dip, then what each mechanism adds in its own time window. Units: % of perfect autoregulation, where 0 is a
 *  rigid pipe and 100 means that resistance rises in the same proportion as pressure. `parts` is a row of
 *  MOUSE_STEP; `on` switches mechanisms. Standard errors are added as if the parts were independent. */
export function response(parts, { myogenic = true, tgf = true, third = true } = {}) {
  const adds = [[parts.dip, parts.dipSem], myogenic && [parts.myo, parts.myoSem], tgf && [parts.tgf, parts.tgfSem], third && [parts.third, parts.thirdSem]].map((x) => x || [0, 0]);
  let level = 0; const ends = [1, 5, 25, 100].map((t, i) => { level += adds[i][0]; return [t, level]; });
  return { ends, total: level, sem: Math.hypot(...adds.map((x) => x[1])) };
}
/** Flow after pressure goes from `from` to `to`, relative to the flow before, when resistance follows with `percent` of perfect. */
export function flowAfter(percent, from, to) { const s = to / from - 1; return (1 + s) / (1 + (percent / 100) * s); }
