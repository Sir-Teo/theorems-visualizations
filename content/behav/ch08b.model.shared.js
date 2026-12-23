// Models for BEHAV 8.3 (inertia and default rules) and 8.4 (the Save More Tomorrow plan). Pure functions, no drawing.
import { FIRST } from './ch08b.data.shared.js';

/* ── 8.3 ── */
/** Share who have not yet acted on their wish after t months: a part `never` never acts, of the others a part `p` acts each month. */
export const passive = (t, p, never) => never + (1 - never) * (1 - p) ** t;
/** Participation when a share `wish` wants to join: people must sign up, or are in until they leave. */
export const optIn = (t, wish, p, never) => wish * (1 - passive(t, p, never));
export const auto = (t, wish, p, never) => wish + (1 - wish) * passive(t, p, never);
/** Mean over whole months a…b. */
export const meanOver = (f, a, b) => { let s = 0; for (let t = a; t <= b; t++) s += f(t); return s / (b - a + 1); };

const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const ranks = (a) => a.map((x) => a.reduce((s, y) => s + (y < x ? 1 : y === x ? 0.5 : 0), 0.5));
/** Spearman's rank correlation. */
export function rankCorrelation(a, b) { const x = ranks(a), y = ranks(b), mx = mean(x), my = mean(y); let sxy = 0, sxx = 0, syy = 0; x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; syy += (y[i] - my) ** 2; }); return sxy / Math.sqrt(sxx * syy); }
/** Difference of group means (group `flag` true minus the rest) and the share of all regroupings of the same sizes with a difference at least as large. */
export function regroup(values, flag) {
  const n = values.length, k = flag.filter(Boolean).length, total = values.reduce((s, x) => s + x, 0), gap = (sum) => sum / k - (total - sum) / (n - k), seen = gap(values.reduce((s, x, i) => s + (flag[i] ? x : 0), 0)); let all = 0, large = 0;
  const walk = (i, left, sum) => { if (left === 0) { all++; if (Math.abs(gap(sum)) >= Math.abs(seen) - 1e-9) large++; return; } if (n - i < left) return; walk(i + 1, left - 1, sum + values[i]); walk(i + 1, left, sum); };
  walk(0, k, 0); return { gap: seen, share: large / all, all };
}
/** Two rules applied to the same cases. `moved`: points of cases in which a family that refused agrees because of the opt-out law. */
export function rules(c, moved = 0) {
  const silent = c.agree + c.against + c.unknown, m = Math.min(moved, c.against), donorsIn = c.yes + c.agree;
  return { silent, moved: m, registerIn: c.yes + c.overruled, registerOut: 100 - c.no, donorsIn, donorsOut: donorsIn + c.unknown + m };
}
/** The Dutch cases of 2018 with another share of silent people and of families without a view (both in %). Everything else keeps its proportions. */
export function reshape(base, silent, unknown) {
  const s0 = base.agree + base.against + base.unknown, k = (100 - silent) / (100 - s0), told = silent * (1 - unknown / 100), a = base.agree / (base.agree + base.against);
  return { yes: base.yes * k, overruled: base.overruled * k, no: base.no * k, agree: told * a, against: told * (1 - a), unknown: (silent * unknown) / 100 };
}

/* ── 8.4 ── */
/** Take-home pay per 100 of starting pay after k = 0…n raises of g % with the saving rate stepping up by d points each time from s %. */
export const takeHome = (g, d, n = 4, s = 3.5) => Array.from({ length: n + 1 }, (_, k) => 100 * (1 + g / 100) ** k * (1 - (s + k * d) / 100));
/** Smallest raise (%) for which step k (1, 2, …) leaves take-home pay unchanged. */
export const raiseNeeded = (d, k, s = 3.5) => (100 * d) / (100 - s - k * d);
/** Pay, saving rate and take-home pay month by month. `linked`: each step comes with the raise; otherwise the raise comes six months after the step. `delay` months to the first step. */
export function timeline({ g, d, linked, delay, n = 4, s = 3.5, months = 45 }) {
  const lag = linked ? 0 : 6, out = [];
  for (let t = 0; t <= months; t++) { const steps = t < delay ? 0 : Math.min(n, Math.floor((t - delay) / 12) + 1), ups = t < delay + lag ? 0 : Math.min(n, Math.floor((t - delay - lag) / 12) + 1), pay = 100 * (1 + g / 100) ** ups, rate = s + steps * d; out.push({ t, steps, ups, pay, rate, home: pay * (1 - rate / 100) }); }
  return out;
}
/** Falls of take-home pay from one month to the next, including a fall at sign-up itself (month 0). */
export function falls(line, s = 3.5) { const out = []; let last = 100 - s; for (const q of line) { if (q.home < last - 1e-9) out.push({ t: q.t, from: last, to: q.home, size: last - q.home }); last = q.home; } return out; }
/** Part of the first step that shows up as lower take-home pay: 1 without the link, less with it. */
export function visible(g, d, linked, s = 3.5) { if (!linked) return 1; const cut = 100 - s - (1 + g / 100) * (100 - s - d); return Math.min(1, Math.max(0, cut) / ((1 + g / 100) * d)); }
/** Least worth of one unit saved (against one unit spent) at which a worker signs. Losses count `loss` times; anything that is not today is scaled by `beta`. */
export const threshold = ({ g, d, linked, later, loss, beta }) => (1 + (loss - 1) * visible(g, d, linked)) / (later ? 1 : beta);
/** Standard normal distribution function (Abramowitz & Stegun 7.1.26, error below 1e-7). */
export function Phi(z) { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x), e = 1 - t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x); return z < 0 ? (1 - e) / 2 : (1 + e) / 2; }
export const SPREAD = 0.65; // assumed spread of the worth of saving (standard deviation of its logarithm)
/** Share who sign: the worth is spread log-normally around a median. */
export const signers = (limit, median) => 1 - Phi(Math.log(limit / median) / SPREAD);

/** Joiners still in the plan at raises 0–4: the real numbers, nobody leaving, or a share `quit` (%) leaving between raises. */
export function staying(kind, quit = 0) { const n = FIRST.joined.n; return kind === 'real' ? FIRST.still : Array.from({ length: 5 }, (_, k) => (kind === 'none' || k < 2 ? n : Math.round(n * (1 - quit / 100) ** (k - 1)))); }
/** Mean rate of the joiners if each raise adds `d` points for those still in. Leavers keep their rate, or go back to the start. */
export function path(still, keep = true, d = 3, s = 3.5) { const out = [s]; for (let k = 1; k < still.length; k++) out.push(keep ? out[k - 1] + (d * still[k]) / still[0] : s + (d * k * still[k]) / still[0]); return out; }
/** Whole-workforce change of the mean saving rate and the part owed to the joiners, if a share `anyway` (%) of their rise would have come without the plan. */
export function workforce(groups, anyway = 0) {
  const n = groups.reduce((s, q) => s + q[1], 0), in_ = groups.filter((q) => /oined/.test(q[0])), sum = (a) => a.reduce((s, q) => s + q[1] * (q[3] - q[2]), 0), joined = in_.reduce((s, q) => s + q[1], 0);
  return { n, joined, all: sum(groups) / n, joiners: sum(in_) / joined, plan: (sum(in_) / n) * (1 - anyway / 100) };
}
