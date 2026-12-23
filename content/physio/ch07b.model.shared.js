// Models for PHYSIO 7.5–7.8. Every function is pure; the views and the tests import them.
// Species and provenance of each parameter are stated in the item texts and in ch07b.data.shared.js.

/* ── 7.5 creatinine: steady state and time course ────────────────────────── */

/** CKD-EPI 2021 creatinine equation, exactly as published (Inker et al. 2021, Table 2), no race term.
 *  scr in mg/dL, age in years; returns mL/min/1.73 m². */
export function ckdepi2021({ scr, age, female }) {
  const k = female ? 0.7 : 0.9, a1 = female ? -0.241 : -0.302;
  return 142 * Math.min(scr / k, 1) ** a1 * Math.max(scr / k, 1) ** -1.2 * 0.9938 ** age * (female ? 1.012 : 1);
}
/** CKD-EPI 2009, for history only: it carries a coefficient 1.159 applied to Black participants. */
export function ckdepi2009({ scr, age, female, black }) {
  const k = female ? 0.7 : 0.9, a = female ? -0.329 : -0.411;
  return 141 * Math.min(scr / k, 1) ** a * Math.max(scr / k, 1) ** -1.209 * 0.993 ** age * (female ? 1.018 : 1) * (black ? 1.159 : 1);
}

/** Mass balance V·dC/dt = G − CL·C (Chen & Chiaramonte 2021, Eq. 1, volume held constant here).
 *  C in mg/dL, V in L, G in mg/min, CL in mL/min. Returns the steady state, the time constant in hours,
 *  the concentration at a time in hours, and the time in hours to reach a concentration. */
export function kinetics({ V = 42, G = 1.2, CL, C0 }) {
  const ss = (100 * G) / CL, tau = (1000 * V) / CL / 60, start = C0 ?? ss;
  return {
    ss, tau, start,
    at: (h) => ss + (start - ss) * Math.exp(-h / tau),
    // time to reach c, or null when the course never gets there
    timeTo: (c) => (ss > start ? (c <= start || c >= ss ? null : tau * Math.log((ss - start) / (ss - c))) : ss < start ? (c >= start || c <= ss ? null : tau * Math.log((start - ss) / (c - ss))) : null),
  };
}
/** A sudden loss: clearance falls from CL0 to CL1 while generation and volume stay put. */
export function suddenLoss({ V = 42, G = 1.2, CL0, CL1, hours = 24 }) {
  const K = kinetics({ V, G, CL: CL1, C0: (100 * G) / CL0 }), end = K.at(hours);
  return { ...K, baseline: K.start, final: end, rise: end - K.start, percent: (100 * (end - K.start)) / K.start, half: K.timeTo(1.5 * K.start), absolute: K.timeTo(K.start + 0.5) };
}

/* ── 7.6 PAH: mass balance across the kidney ─────────────────────────────── */

/** Fick mass balance for a substance removed in one pass. RPF in mL/min, arterial Pa in mg/mL,
 *  extraction E = (Pa − Pv)/Pa, urine flow in mL/min. Everything else follows. */
export function extractionBalance({ RPF, E, Pa = 0.02, urine = 1, Hct = 0.42, assumed = 0.9 }) {
  const Pv = Pa * (1 - E), removed = RPF * Pa * E, clearance = E * RPF;
  return {
    Pv, removed, urineConc: removed / urine, clearance,
    inferred: clearance / assumed, // the flow one reports when E is assumed rather than measured
    error: assumed === 0 ? null : (100 * (clearance / assumed - RPF)) / RPF,
    blood: clearance / E / (1 - Hct), truePlasma: clearance / E,
  };
}

/* ── 7.7 two resistances with oncotic feedback ───────────────────────────── */

/** Plasma colloid osmotic pressure, mmHg, for protein C in g/dL: the polynomial used by
 *  Richfield et al. 2020 (attributed there to Papenfuss & Gross 1978; usually cited to
 *  Landis & Pappenheimer 1963, which we could not read). */
export const oncotic = (C) => 2.1 * C + 0.16 * C * C + 0.009 * C * C * C;

/** Filtration along one glomerular capillary at a given capillary pressure.
 *  dq/dx = Kf·max(ΔP − Π(C), 0), C(x) = CA·Qa/(Qa − q); Kf in nL/(min·mmHg), flows in nL/min. */
export function capillary({ Pgc, Pbs = 13, CA = 5.5, Kf = 4.8, Qa, n = 400, feedback = true }) {
  const dP = Pgc - Pbs, h = 1 / n;
  let q = 0, stopped = null;
  for (let i = 0; i < n; i++) {
    const rate = (y) => { const C = feedback ? (CA * Qa) / Math.max(Qa - y, 1e-9) : CA; return Math.max(dP - oncotic(C), 0) * Kf; };
    const k1 = rate(q), k2 = rate(q + 0.5 * h * k1), k3 = rate(q + 0.5 * h * k2), k4 = rate(q + h * k3);
    const step = (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
    if (step === 0 && stopped === null) stopped = i * h;
    q = Math.min(q + step, Qa * 0.999999);
  }
  const Cend = feedback ? (CA * Qa) / Math.max(Qa - q, 1e-9) : CA;
  return { SNGFR: q, Cend, netEnd: dP - oncotic(Cend), equilibrium: stopped, dP };
}

/** One nephron as two resistances in series with filtration taken out at the glomerulus:
 *  (MAP − Pgc)/Ra = SNGFR + (Pgc − Pv)/Re, with SNGFR from the capillary integration.
 *  Resistances in mmHg/(nL/min); pressures in mmHg. Pgc is solved for, not assumed. */
export function nephron({ MAP = 115, Pv = 13, Pbs = 13, CA = 5.5, Kf = 4.8, Ra, Re, feedback = true, n = 400 }) {
  const residual = (P) => {
    const Qa = (MAP - P) / Ra;
    if (Qa <= 0) return -1e9;
    const c = capillary({ Pgc: P, Pbs, CA, Kf, Qa, n, feedback });
    return Qa - c.SNGFR - (P - Pv) / Re;
  };
  let lo = Pv, hi = MAP;
  for (let i = 0; i < 60; i++) { const mid = 0.5 * (lo + hi); if (residual(mid) > 0) lo = mid; else hi = mid; }
  const Pgc = 0.5 * (lo + hi), Qa = (MAP - Pgc) / Ra, c = capillary({ Pgc, Pbs, CA, Kf, Qa, n, feedback });
  return { Pgc, Qa, SNGFR: c.SNGFR, FF: Qa > 0 ? c.SNGFR / Qa : 0, Cend: c.Cend, netEnd: c.netEnd, equilibrium: c.equilibrium, dP: c.dP, Ra, Re, residual: residual(Pgc) };
}

/** Resistances that put the baseline nephron at a chosen capillary pressure and afferent plasma flow. */
export function fitNephron({ Pgc, Qa, MAP = 115, Pv = 13, Pbs = 13, CA = 5.5, Kf = 4.8, n = 2000 }) {
  const Ra = (MAP - Pgc) / Qa, c = capillary({ Pgc, Pbs, CA, Kf, Qa, n }), Re = (Pgc - Pv) / (Qa - c.SNGFR);
  return { Ra, Re, SNGFR: c.SNGFR, FF: c.SNGFR / Qa };
}

/** Filtration fraction from whole-kidney numbers. */
export const filtrationFraction = (GFR, RPF) => (RPF > 0 ? GFR / RPF : null);

/* ── 7.8 transport maximum, threshold and splay ──────────────────────────── */

const SQ2 = Math.SQRT2;
/** Standard normal distribution function, through the error function. */
export function Phi(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804014327 * Math.exp(-0.5 * z * z);
  const p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - p : p;
}

/** Glucose titration at plasma glucose BG (mg/dL).
 *  GFR in dL/min, Tm in mg/min. `kind`:
 *   - 'ideal'    : reabsorption = min(load, Tm), a corner with no splay;
 *   - 'nephrons' : nephrons differ, load/capacity ratio lognormal with coefficient of variation cv,
 *                  capacity-weighted mean 1 (so the whole-kidney Tm is unchanged);
 *   - 'carrier'  : one gradual carrier, reabsorption = Tm·BG/(Km + BG), Km in mg/dL.
 *  Returns filtered load, reabsorption and excretion, all in mg/min. */
export function titrate({ BG, GFR = 1.25, Tm = 375, kind = 'ideal', cv = 0.25, Km = 60 }) {
  const load = GFR * BG;
  let reab;
  if (kind === 'carrier') reab = (Tm * BG) / (Km + BG);
  else if (kind === 'nephrons' && cv > 0) {
    const s = Math.sqrt(Math.log(1 + cv * cv)), u = load / Tm;
    if (u <= 0) reab = 0;
    else { const a = Math.log(1 / u); reab = load - Tm * (u * Phi((0.5 * s * s - a) / s) - Phi((-0.5 * s * s - a) / s)); }
  } else reab = Math.min(load, Tm);
  return { load, reab: Math.min(reab, load), excreted: Math.max(load - reab, 0) };
}
/** The plasma glucose at which excretion first passes `spill` mg/min (the apparent threshold),
 *  or null if it never does inside `max` mg/dL. */
export function threshold(opts, spill = 1, max = 900) {
  const f = (BG) => titrate({ ...opts, BG }).excreted - spill;
  if (f(max) <= 0) return null;
  let lo = 0, hi = max;
  if (f(0) > 0) return 0;
  for (let i = 0; i < 60; i++) { const mid = 0.5 * (lo + hi); if (f(mid) > 0) hi = mid; else lo = mid; }
  return 0.5 * (lo + hi);
}
/** Ideal (no-splay) threshold: the plasma glucose whose filtered load equals Tm. */
export const idealThreshold = (Tm, GFR = 1.25) => Tm / GFR;
/** Splay as Rieselbach measured it: the area between the ideal and the actual reabsorption curves,
 *  in mg²/(min²·dL⁻¹)·… — we report it in the same units DeFronzo used, mg²/min², by integrating
 *  over the filtered load in mg/min. */
export function splayArea(opts, max = 900, n = 1800) {
  const Tm = opts.Tm ?? 375, GFR = opts.GFR ?? 1.25;
  let a = 0;
  for (let i = 0; i < n; i++) {
    const BG = ((i + 0.5) * max) / n, t = titrate({ ...opts, BG });
    a += (Math.min(t.load, Tm) - t.reab) * ((max * GFR) / n);
  }
  return a;
}
/** The threshold model of Polidori et al. 2013: no splay at all. UGE in mg/min. */
export const polidori = ({ BG, RTG, GFR = 1.25 }) => Math.max(0, GFR * (BG - RTG));
/** mg/min to grams a day. */
export const perDay = (mgPerMin) => (mgPerMin * 1440) / 1000;
