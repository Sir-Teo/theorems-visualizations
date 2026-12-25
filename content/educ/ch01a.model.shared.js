// Models for EDUC 1.1–1.4: two forgetting curves, three measures of gain, two markers, two sorters.
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const sum = (xs) => xs.reduce((a, b) => a + b, 0);
export const mean = (xs) => sum(xs) / xs.length;
export function rng(seed) { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export function correlation(x, y) { const a = mean(x), b = mean(y); let u = 0, v = 0, w = 0; x.forEach((q, i) => { u += (q - a) * (y[i] - b); v += (q - a) ** 2; w += (y[i] - b) ** 2; }); return u / Math.sqrt(v * w); }

/* ── 1.1 ── */
/** Share still right on day t: start a, falling to 37% of itself in tau days. */
export const kept = (a, tau, t) => a * Math.exp(-t / tau);
/** The day after the start on which two such curves meet, or null. */
export function crossing(a, ta, b, tb) { const rate = 1 / ta - 1 / tb, l = Math.log(a / b); if (!l || !rate) return null; const t = l / rate; return t > 0 ? t : null; }

/* ── 1.2 ── */
export const share = (pre, post) => (post - pre) / (100 - pre);
/** Rankings of classes [{pre, post}] by a measure, compared with whole numbers: groups of equals, best first. */
export const COMPARE = { post: (p, q) => q.post - p.post, gain: (p, q) => q.post - q.pre - (p.post - p.pre), share: (p, q) => (q.post - q.pre) * (100 - p.pre) - (p.post - p.pre) * (100 - q.pre) };
export function ranking(classes, key) { const f = COMPARE[key], order = classes.map((_, i) => i).sort((i, j) => f(classes[i], classes[j]) || i - j), out = []; order.forEach((i) => { const last = out.at(-1); if (last && f(classes[last[0]], classes[i]) === 0) last.push(i); else out.push([i]); }); return out; }

/** Hake's design with an invented law: 14 + 16 + 32 courses, 14 of them taught the traditional way. */
export const SURVEY = { groups: [[14, 28, 4], [16, 39, 3], [32, 48, 7]], spread: 8, trad: [0.23, 0.04], active: [0.48, 0.14], measured: { post: 0.55, gain: -0.49, share: 0.02 } };
export const LAWS = {
  same: (L) => L,
  points: (L, p) => Math.min(1, (L * 58) / (100 - p)),
  easy: (L, p) => Math.min(1, L * Math.sqrt((100 - p) / 58)),
};
export function courses(law, seed, spread = SURVEY.spread) {
  const r = rng(seed), out = [], draw = (m, s, lo, hi) => { let x; do x = m + s * normal(r); while (x < lo || x > hi); return x; };
  SURVEY.groups.forEach(([n, m, trad]) => { for (let i = 0; i < n; i++) { const pre = draw(m, spread, 18, 71), old = i < trad, L = draw(...(old ? SURVEY.trad : SURVEY.active), 0.05, 0.9), g = LAWS[law](L, pre); out.push({ pre, old, g, gain: g * (100 - pre), post: pre + g * (100 - pre) }); } });
  return out;
}
export const links = (cs) => { const p = cs.map((c) => c.pre); return { post: correlation(p, cs.map((c) => c.post)), gain: correlation(p, cs.map((c) => c.gain)), share: correlation(p, cs.map((c) => c.g)) }; };
/** Middle 90% of the three correlations in many surveys. */
export function linkRange(law, runs = 400, spread = SURVEY.spread) { const all = Array.from({ length: runs }, (_, k) => links(courses(law, 1000 + k, spread))), cut = Math.round(runs * 0.05); return Object.fromEntries(['post', 'gain', 'share'].map((q) => { const v = all.map((a) => a[q]).sort((a, b) => a - b); return [q, [v[cut - 1], v[runs >> 1], v[runs - cut]]]; })); }

/* Pupils whose true share known is spread as Beta(4,4); a test has n independent items. */
const logGamma = (x) => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, s = 1.000000000190015; const t = x + 5.5; for (const k of c) s += k / ++y; return (x + 0.5) * Math.log(t) - t + Math.log((2.5066282746310005 * s) / x); };
const logBeta = (a, b) => logGamma(a) + logGamma(b) - logGamma(a + b);
export const preChance = (n, x) => Math.exp(logGamma(n + 1) - logGamma(x + 1) - logGamma(n - x + 1) + logBeta(4 + x, 4 + n - x) - logBeta(4, 4));
/** Expected share gained by pupils who had x of n right before, when every unknown item is learned with chance L. */
export function ownShare(n, x, L) { const p = (4 + x) / (8 + n), after = p + L * (1 - p); return (after - x / n) / (1 - x / n); }
/** Long-run mean of the pupils' own shares; pupils with a full mark before have none and are left out. */
export function meanOwnShare(n, L) { let a = 0, w = 0; for (let x = 0; x < n; x++) { const q = preChance(n, x); a += q * ownShare(n, x, L); w += q; } return a / w; }
/** One class: scores before and after, counted item by item. */
export function pupils(n, L, seed, size = 30) {
  const r = rng(seed), beta = () => { const u = Array.from({ length: 7 }, r).sort((a, b) => a - b); return u[3]; }; // 4th of 7 uniform numbers: Beta(4,4)
  return Array.from({ length: size }, () => { const p = beta(), later = p + L * (1 - p); let pre = 0, post = 0; for (let i = 0; i < n; i++) { if (r() < p) pre++; if (r() < later) post++; } return { pre, post }; });
}

/* ── Agreement of two people who put the same things into k boxes ── */
/** a, b: lists of box numbers (null = not yet placed). kappa is null when chance agreement is 1. */
export function agreement(a, b) {
  const both = a.map((x, i) => [x, b[i]]).filter(([x, y]) => x != null && y != null), n = both.length; if (!n) return { n: 0, same: 0, po: null, pe: null, kappa: null };
  const same = both.filter(([x, y]) => x === y).length, boxes = [...new Set(both.flat())], pe2 = sum(boxes.map((k) => both.filter(([x]) => x === k).length * both.filter(([, y]) => y === k).length));
  return { n, same, po: same / n, pe: pe2 / (n * n), kappa: pe2 === n * n ? null : (same * n - pe2) / (n * n - pe2) };
}
/** Chance that two fair coins agree on at least k of n yes-or-no answers. */
export function coins(n, k) { let c = 1, s = 0; for (let i = 0; i <= n; i++) { if (i >= k) s += c; c = (c * (n - i)) / (i + 1); } return s / 2 ** n; }

/* ── 1.3 The wording of an aim ── */
// Invented answers to “Why do some volcanoes explode while others only flow?”. facts, links: what marker 1 and marker 2 count.
export const ANSWERS = [
  { text: 'The magma is thick, so the gas cannot get out. Pressure grows until it blows up.', facts: [3, 3], links: [2, 2] },
  { text: 'A volcano has a crater, a vent, lava and ash.', facts: [4, 4], links: [0, 0] },
  { text: 'Because it is so hot inside.', facts: [1, 1], links: [0, 0] },
  { text: 'Runny lava lets the gas out, so it just flows. Thick lava traps it.', facts: [2, 2], links: [2, 2] },
  { text: 'There is gas in the magma and that pushes.', facts: [2, 2], links: [1, 1] },
  { text: 'Explosive eruptions occur where viscous magma retains its dissolved gas.', facts: [3, 3], links: [2, 2], copied: true },
  { text: 'Etna is in Italy, Fuji is in Japan. Some volcanoes are flat, some steep.', facts: [4, 4], links: [0, 0] },
  { text: 'It is like a shaken bottle: the bubbles grow and push it all out.', facts: [2, 2], links: [2, 1] },
  { text: 'Pressure!', facts: [1, 1], links: [0, 0] },
  { text: 'Gas makes it explode. Lava is melted rock.', facts: [2, 2], links: [1, 1] },
];
export const WORDS = {
  verb: { vague: 'understand', list: 'list facts about', explain: 'explain, with causes,' },
  notes: { none: '', closed: 'with the notes closed' },
  bar: { none: '', two: 'two or more' },
};
/** An invented marker (0 or 1). Whatever the aim leaves open, each fills in alone: marker 1 counts facts, asks for one and lets copying pass; marker 2 counts causal links, asks for two and refuses copies. */
export function passes(answer, marker, { verb, notes, bar }) {
  if (answer.copied && (notes === 'closed' || marker === 1)) return false;
  const what = verb === 'list' ? 'facts' : verb === 'explain' ? 'links' : marker ? 'links' : 'facts';
  return answer[what][marker] >= (bar === 'two' ? 2 : marker ? 2 : 1);
}
export const marksOf = (marker, aim) => ANSWERS.map((q) => (passes(q, marker, aim) ? 1 : 0));

/** Two-way layout, papers in rows and markers in columns: intraclass correlations of one marker. */
export function icc(rows) {
  const n = rows.length, k = rows[0].length, g = mean(rows.map(mean)), R = rows.map(mean), C = rows[0].map((_, j) => mean(rows.map((r) => r[j])));
  const MSR = (k * sum(R.map((x) => (x - g) ** 2))) / (n - 1), MSC = (n * sum(C.map((x) => (x - g) ** 2))) / (k - 1), MSE = sum(rows.flatMap((r, i) => r.map((x, j) => (x - R[i] - C[j] + g) ** 2))) / ((n - 1) * (k - 1));
  return { order: (MSR - MSE) / (MSR + (k - 1) * MSE), exact: (MSR - MSE) / (MSR + (k - 1) * MSE + (k * (MSC - MSE)) / n) };
}
export function meanCorrelation(rows) { const cols = rows[0].map((_, j) => rows.map((r) => r[j])), out = []; cols.forEach((x, i) => cols.slice(i + 1).forEach((y) => out.push(correlation(x, y)))); return mean(out); }

/* ── 1.4 ── */
/** Two sorters, true levels equally common among six. Each hits the true level with chance h and otherwise slips to a neighbour (end levels slip inwards). Joint table after merging neighbours into k = 6, 3 or 2 levels. */
export function sorters(h, k) {
  const say = (t) => { const p = Array(6).fill(0); p[t] += h; const near = t === 0 ? [1] : t === 5 ? [4] : [t - 1, t + 1]; near.forEach((q) => { p[q] += (1 - h) / near.length; }); return p; };
  const J = Array.from({ length: k }, () => Array(k).fill(0)), w = 6 / k; for (let t = 0; t < 6; t++) { const p = say(t); p.forEach((x, i) => p.forEach((y, j) => { J[Math.floor(i / w)][Math.floor(j / w)] += (x * y) / 6; })); }
  const po = sum(J.map((r, i) => r[i])), pe = sum(J.map((r, i) => sum(r) * sum(J.map((q) => q[i])))); return { J, po, pe, kappa: (po - pe) / (1 - pe) };
}
/** 100 pupils, two questions: r solve the recall question; of them c% solve the other, of the rest d%. Whole pupils. */
export function twoQuestions(r, c, d) { const both = Math.round((r * c) / 100), only = Math.round(((100 - r) * d) / 100); return { both, low: r - both, high: only, none: 100 - r - only, recall: r, other: both + only }; }
