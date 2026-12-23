// Models and experiment plans for PSYCH 8.7 (Stroop), 8.8 (spatial cueing) and 8.9 (visual search). No drawing in here.
import * as M from '../../assets/js/viz/math.js';
import { cross, exGauss, ordered, rng } from './ch08.run.shared.js';
export { rng };

const Phi = (z) => 0.5 * M.erfc(-z / Math.SQRT2), density = (z) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
const Z = M.dist.normal(0, 1);
export const normalShare = Phi, normalQuantile = (p) => Z.quantile(p);
/** Factor for a 95% interval of a mean from n values. */
export const tFactor = (n) => M.dist.studentT(n - 1).quantile(0.975);

/* ── 8.7 ── */
export const INKS = ['blue', 'orange', 'gray', 'ink'], NEUTRAL = ['lot', 'ship', 'cross', 'advice']; // neutral words as in Hedge, Powell & Sumner 2018
/** The word for an ink on this page; the text colour is black on a light page and white on a dark one. */
export const inkName = (c, dark) => ({ gray: 'grey', ink: dark ? 'white' : 'black' })[c] ?? c;
const BASE = 640, TAU = { same: 110, plain: 110, other: 140 };
/** set = { version: 'colour' | 'count', n: trials of each kind, dark, cost, gain }; cost and gain only drive the simulated observer. */
export const stroopTask = (settings, more = {}) => ({
  settings, practice: 12, rest: 36, columns: 4, rules: { min: 200, max: 3000, afterError: true }, feedback: { practice: 700 },
  plan: (r, set) => {
    const count = set.version === 'count', values = count ? [1, 2, 3, 4] : INKS, map = count ? values : r.shuffle(values), others = {}, plain = r.shuffle(count ? [...'XHNZ'] : NEUTRAL);
    const list = cross({ kind: ['same', 'plain', 'other'], value: values }, set.n / 4).map((q, i) => {
      if (q.kind === 'other' && !others[q.value]?.length) others[q.value] = r.shuffle(values.filter((c) => c !== q.value));
      return { ...q, map, answer: q.value, word: q.kind === 'same' ? q.value : q.kind === 'other' ? others[q.value].pop() : plain[i % 4] };
    });
    return ordered(list, r, (a, b) => a.value !== b.value && a.word !== b.word);
  },
  answers: (q, set) => q.map.map((c, i) => (set.version === 'count' ? { value: c, label: `${c}`, keys: [`${c}`, 'dfjk'[i]] } : { value: c, label: inkName(c, set.dark), swatch: c, keys: ['dfjk'[i], `${i + 1}`] })),
  phases: () => [{ name: 'cross', ms: 500 }, { name: 'word', ms: 4000, go: true }],
  observer: (q, r, set) => ({ value: r() < { same: 0.02, plain: 0.03, other: 0.07 }[q.kind] ? r.pick(q.map.filter((c) => c !== q.value)) : q.value, rt: exGauss(r, trueStroop(set)[q.kind] - TAU[q.kind], 60, TAU[q.kind]) }),
  ...more,
});
/** Mean times of the simulated observer. */
export const trueStroop = (set) => ({ same: BASE - set.gain, plain: BASE, other: BASE + set.cost });
/** 100 colour words, each word 5 times in each of the four other inks, no word or ink twice in a row (our arrangement, Stroop's rule). */
export const FIVE = ['red', 'blue', 'green', 'brown', 'purple'];
export const sheet = () => ordered(FIVE.flatMap((word) => FIVE.filter((c) => c !== word).flatMap((ink) => Array.from({ length: 5 }, () => ({ word, ink })))), rng(35), (a, b) => a.word !== b.word && a.ink !== b.ink);
/** Items done after s seconds at the mean pace of a sheet that takes T seconds for 100. */
export const itemsDone = (s, T) => Math.min(100, Math.floor((100 * s) / T + 1e-9));
/** Least squares line of log time on log day. */
export const practiceLaw = (y) => { const f = M.linreg(y.map((_, i) => Math.log(i + 1)), y.map(Math.log)); return { a: Math.exp(f.intercept), b: -f.slope, at: (d) => Math.exp(f.intercept) * d ** f.slope }; };

/* ── 8.8 ── */
export const DELAYS = [300, 400, 500, 600];
/** 100 trials with an arrow, valid of them right; 20 with a line that points nowhere; 12 without a target. */
export const cueTask = (settings, more = {}) => ({
  settings, practice: 10, rest: 44, rules: { min: 100, max: 1000 }, tap: 'seen', answers: [{ value: 'seen', label: 'Seen', keys: [' '] }],
  plan: (r, set) => {
    const cells = (cue, n) => { const list = cross({ side: [-1, 1], delay: DELAYS }, Math.ceil(n / 8)), whole = list.slice(0, 8 * Math.floor(n / 8)), rest = r.shuffle(list.slice(whole.length)).slice(0, n - whole.length); return [...whole, ...rest].map((q) => ({ ...q, cue, answer: 'seen', points: cue === 'neutral' ? 0 : cue === 'valid' ? q.side : -q.side })); };
    return r.shuffle([...cells('valid', set.valid), ...cells('invalid', 100 - set.valid), ...cells('neutral', 20), ...Array.from({ length: 12 }, (_, i) => ({ cue: 'none', side: 0, delay: DELAYS[i % 4], points: i % 6 === 0 ? 0 : i % 2 ? 1 : -1, answer: null }))]);
  },
  phases: (q, r) => [{ name: 'fix', ms: r.uniform(600, 1000), loose: true }, { name: 'cue', ms: q.delay }, { name: 'target', ms: 1000, go: true }],
  observer: (q, r, set) => (q.answer ? (r() < 0.02 ? null : { value: 'seen', rt: exGauss(r, 270 + { valid: -set.gain, neutral: 0, invalid: set.loss }[q.cue], 30, 45) }) : r() < 0.04 ? { value: 'seen', rt: exGauss(r, 300, 30, 45) } : null),
  ...more,
});
/**
 * Two places, unit noise. A signal lifts one place by dCued or dOther. The best observer, who knows how often the cue is right (v), says yes if
 * v·exp(dCued·x − dCued²/2) + (1 − v)·exp(dOther·y − dOther²/2) > 1 (signal and no signal equally often).
 */
export const saysYes = (x, y, v, dc, d) => v * Math.exp(dc * x - (dc * dc) / 2) + (1 - v) * Math.exp(d * y - (d * d) / 2) > 1;
/** The y above which the answer is yes, for a given x; −Infinity when x alone is enough. */
export const border = (x, v, dc, d) => { const left = 1 - v * Math.exp(dc * x - (dc * dc) / 2); return left <= 0 ? -Infinity : (Math.log(left / (1 - v)) + (d * d) / 2) / d; };
/** Share of "yes" when the means at the cued and the other place are a and b. */
export function yesShare(a, b, v, dc, d, n = 400) { // midpoint sum up to the x that is enough alone, exact beyond it
  const top = dc / 2 - Math.log(v) / dc, lo = a - 8; if (top <= lo) return 1; let s = 0; // steps shrink towards that x, where the border falls off
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = top - (top - lo) * u * u; s += 2 * u * density(x - a) * Phi(b - border(x, v, dc, d)); }
  return (s * (top - lo)) / n + Phi(a - top);
}
export const detect = (v, dc, d) => ({ cued: yesShare(dc, 0, v, dc, d), other: yesShare(0, d, v, dc, d), empty: yesShare(0, 0, v, dc, d) });
/** Right answers in a two-way judgement (leans left or right) whose two pictures are d apart, when the target's place is marked:
    the cue then says nothing useful, and the other place is ignored. */
export const judged = (d) => Phi(d / 2);
/** The same judgement without the mark: signals x at the cue and y elsewhere, +d/2 or −d/2 at one of them. The best observer weighs both by v. */
export const leansRight = (x, y, v, d) => v * Math.sinh((d * x) / 2) + (1 - v) * Math.sinh((d * y) / 2) > 0;
/** Radius that holds half of a round normal cloud with spread 1. */
export const HALF_RING = Math.sqrt(2 * Math.LN2);
/** Paired difference from two means and the printed t: value and 95% half width. */
export const fromT = (diff, t, n) => ({ value: diff, half: (tFactor(n) * Math.abs(diff)) / t });
/** Mean and 95% interval of n values. */
export const meanRange = (x) => { const n = x.length, m = M.mean(x); if (n < 2) return { value: m, half: null }; return { value: m, half: tFactor(n) * Math.sqrt(M.variance(x) / n) }; };
export const drawPeople = (list, n, seed) => rng(1000 + seed).shuffle(list).slice(0, n);

/* ── 8.9 ── */
/** Mean number of looks beyond the first per other item when the target is found (p), and per item when nothing is there (a).
    Items are visited from the highest activation down: target N(g, 1), others N(0, 1). Items below a threshold that the target itself
    misses with chance m are never visited. For m = 0 this is p = Φ(−g/√2), a = 1. */
export function lookRates(g, m) {
  if (m <= 0) return { p: Phi(-g / Math.SQRT2), a: 1, threshold: -Infinity };
  const th = g + Z.quantile(m), n = 1200, top = g + 8, h = (top - th) / n; let s = 0; for (let i = 0; i < n; i++) { const t = th + (i + 0.5) * h; s += density(t - g) * Phi(-t); }
  return { p: (s * h) / (1 - m), a: Phi(-th), threshold: th };
}
export const meanLooks = (n, there, q) => (there ? 1 + (n - 1) * q.p : n * q.a);
/** One search: activations, the order of visits, and whether the target is found. */
export function searchOnce(r, n, there, g, m) {
  const th = lookRates(g, m).threshold, items = Array.from({ length: n }, (_, i) => ({ i, target: there && i === 0, act: r.normal(0, 1) + (there && i === 0 ? g : 0) }));
  const line = items.filter((q) => q.act > th).sort((x, y) => y.act - x.act), at = line.findIndex((q) => q.target), visits = at < 0 ? line : line.slice(0, at + 1);
  return { items, visits, found: at >= 0 };
}
/** Best common base time for given rates and ms per look, and the root mean square misfit to a published search. */
export function fitBase(lab, sizes, g, m, k) {
  const q = lookRates(g, m), gap = sizes.flatMap((n, i) => [lab.there[i] - k * meanLooks(n, true, q), lab.not[i] - k * meanLooks(n, false, q)]), base = M.mean(gap);
  return { base, rms: Math.sqrt(M.mean(gap.map((x) => (x - base) ** 2))) };
}
export const slopeOf = (sizes, y) => M.linreg(sizes, y);
/** Cells of a 5 × 5 field without the middle, one item each, at a jittered place. */
export function places(seed, n) {
  const r = rng(seed), cells = r.shuffle(Array.from({ length: 25 }, (_, i) => i).filter((i) => i !== 12)).slice(0, n);
  return cells.map((c) => ({ x: (c % 5) + 0.5 + r.uniform(-0.2, 0.2), y: Math.floor(c / 5) + 0.5 + r.uniform(-0.2, 0.2) }));
}
/** The items of a trial. Target: orange X (or filled circle). Easy: all others blue X (open circles). Joint: half orange O, half blue X (filled squares, open circles). */
export function display({ seed, n, task, there }) {
  const at = places(seed, n), rest = n - (there ? 1 : 0), half = Math.floor(rest / 2) + (rest % 2 && seed % 2 ? 1 : 0);
  return at.map((p, i) => { const k = there ? i - 1 : i; return { ...p, target: k < 0, warm: k < 0 || (task === 'joint' && k < half), cross: k < 0 || task === 'easy' || k >= half }; });
}
export const SET_SIZES = [4, 8, 16];
export const searchTask = (settings, more = {}) => ({
  settings, practice: 6, rest: 60, columns: 2, rules: { min: 200, max: 4000 }, feedback: { practice: 700 },
  plan: (r, set) => r.shuffle(['easy', 'joint']).flatMap((task) => ordered(cross({ n: SET_SIZES, there: [true, false] }, set.each), r).map((q) => ({ ...q, task, block: task, seed: r.int(1, 1e6), answer: q.there }))),
  answers: [{ value: false, label: 'Not there', keys: ['f'] }, { value: true, label: 'There', keys: ['j'] }],
  phases: () => [{ name: 'fix', ms: 500 }, { name: 'items', ms: 6000, go: true }],
  observer: (q, r, set) => {
    if (q.task === 'easy') return { value: r() < 0.02 ? !q.there : q.there, rt: exGauss(r, 380 + (q.there ? 0 : 40), 40, 70) };
    const s = searchOnce(r, q.n, q.there, set.guide, 0.04); return { value: q.there ? s.found : r() < 0.01, rt: exGauss(r, 400 + LOOK * s.visits.length, 40, 70) };
  },
  ...more,
});
export const LOOK = 45; // ms per look of the simulated observer in the experiment
/** Slopes that the simulated observer really has: [easy there, easy not, joint there, joint not]. */
export const trueSlopes = (guide) => { const q = lookRates(guide, 0.04); return [0, 0, LOOK * q.p, LOOK * q.a]; };
/**
 * Two machines with the same clock of finishing moments. 'one': one item at a time in random order, each look lasting an exponential time of mean k.
 * 'all': all unfinished items share the same total effort; with exponential times the gaps between finishing moments are again exponential with mean k.
 * Returns bars [start, end] per finished item in finishing order. The search ends with the target, or when all are done.
 */
export function timeline(visits, k, r, machine) { let t = 0; return visits.map((q) => { const from = t; t -= k * Math.log(1 - r()); return { i: q.i, target: q.target, from: machine === 'all' ? 0 : from, to: t }; }); }
/** Counts of 1 ms bins joined to bins of the given width. */
export const joinBins = (h, width) => Array.from({ length: Math.ceil(h.length / width) }, (_, i) => h.slice(i * width, (i + 1) * width).reduce((s, x) => s + x, 0));
/** Share of a group of slopes below a cut (a whole number of ms per item). */
export const shareBelow = (h, above, from, cut) => { const all = h.reduce((s, x) => s + x, 0) + above; return h.slice(0, cut - from).reduce((s, x) => s + x, 0) / all; };
/** The cut that sorts two groups best, both groups weighing the same: { cut, wrong }. */
export function bestCut(S, a, b) { let best = { wrong: 1 }; for (let c = S.from; c <= S.from + S[a].length; c++) { const wrong = (1 - shareBelow(S[a], S.above[a], S.from, c) + shareBelow(S[b], S.above[b], S.from, c)) / 2; if (wrong < best.wrong - 1e-12) best = { cut: c, wrong }; } return best; }
