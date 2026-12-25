// Models for LIT 1.9 (small studies and the significance gate) and 1.10 (a story, its claims and its sentences). No drawing here.
import { STORY, STUDIES } from './ch01c.data.shared.js';

/* ── chance ── */
/** Seeded random numbers in (0, 1). */
export function rng(seed) { let a = (seed * 2654435761 + 1013904223) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296; }; }
export const normal = (r) => Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r());
/** Gamma(k, 1) for k ≥ 1 (Marsaglia and Tsang). */
function gamma(r, k) { const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { const x = normal(r), v = (1 + c * x) ** 3; if (v > 0 && Math.log(r()) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v; } }
const lgamma = (x) => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, s = 1.000000000190015; for (const q of c) s += q / ++y; const t = x + 5.5; return -t + (x + 0.5) * Math.log(t) + Math.log((2.5066282746310005 * s) / x); };
export const pdf = (z) => Math.exp(-0.5 * z * z) / 2.5066282746310002;
/** Normal distribution function (Hart 1968 form; error below 1e-14). */
export function cdf(z) {
  const x = Math.abs(z); if (x > 37) return z > 0 ? 1 : 0; const e = Math.exp((-x * x) / 2); let p;
  if (x < 7.07106781186547) p = (e * ((((((0.0352624965998911 * x + 0.700383064443688) * x + 6.37396220353165) * x + 33.912866078383) * x + 112.079291497871) * x + 221.213596169931) * x + 220.206867912376)) / (((((((0.0883883476483184 * x + 1.75566716318264) * x + 16.064177579207) * x + 86.7807322029461) * x + 296.564248779674) * x + 637.333633378831) * x + 793.826512519948) * x + 440.413735824752);
  else p = e / (x + 1 / (x + 2 / (x + 3 / (x + 4 / (x + 0.65))))) / 2.506628274631;
  return z > 0 ? 1 - p : p;
}
/** Average of f(s) over s = √(χ²_ν/ν), the ratio of the measured to the true spread. */
function overSpread(nu, f) { const w = 9 / Math.sqrt(2 * nu), a = Math.max(1e-6, 1 - w), b = 1 + w, m = 240, h = (b - a) / m, k = Math.log(2) + (nu / 2) * Math.log(nu / 2) - lgamma(nu / 2); let sum = 0, all = 0; for (let i = 0; i <= m; i++) { const s = a + i * h, q = (i === 0 || i === m ? 1 : i % 2 ? 4 : 2) * Math.exp(k + (nu - 1) * Math.log(s) - (nu * s * s) / 2); sum += q * f(s); all += q; } return sum / all; }
const crit = new Map();
/** Two-sided 5% limit of t for two groups of n. */
export function limit(n) { if (!crit.has(n)) { const nu = 2 * n - 2; let a = 1.5, b = 6; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (overSpread(nu, (s) => 2 * cdf(-c * s)) > 0.05) a = c; else b = c; } crit.set(n, (a + b) / 2); } return crit.get(n); }
/** What a study with two groups of n readers does when the true effect is d: chance of p < .05 (power), its shares in favour and against, the smallest significant size, and the average of the significant results (signed; in size; in favour only). */
export function design(n, d) {
  const c = limit(n), k = Math.sqrt(2 / n), D = d / k, nu = 2 * n - 2;
  const up = overSpread(nu, (s) => cdf(D - c * s)), down = overSpread(nu, (s) => cdf(-c * s - D)), upSum = overSpread(nu, (s) => (D * cdf(D - c * s) + pdf(c * s - D)) / s), downSum = overSpread(nu, (s) => (D * cdf(-c * s - D) - pdf(c * s + D)) / s), power = up + down;
  return { power, up, down, smallest: c * k, signed: (k * (upSum + downSum)) / power, size: (k * (upSum - downSum)) / power, favour: (k * upSum) / up };
}
/** `count` studies one after another. Each: measured effect d and whether p < .05. Exact for normal scores with equal spread. */
export function studies(seed, count, n, d) { const r = rng(seed), k = Math.sqrt(2 / n), nu = 2 * n - 2, c = limit(n), out = []; for (let i = 0; i < count; i++) { const t = (normal(r) + d / k) / Math.sqrt((2 * gamma(r, nu / 2)) / nu); out.push({ d: t * k, sig: Math.abs(t) > c }); } return out; }
export const GATES = { all: () => true, sig: (q) => q.sig, good: (q) => q.sig && q.d > 0 };
export const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

/* ── one invented study, shuffled ── */
export const TOP = 36, PLAIN_MEAN = 23.47, SPREAD = Math.sqrt((4.38 ** 2 + 5.17 ** 2) / 2);
/** Invented whole scores 0–36: first n read fiction, the last n nonfiction. */
export function readers(seed, n, d) { const r = rng(seed), a = new Int16Array(2 * n); for (let i = 0; i < 2 * n; i++) a[i] = Math.max(0, Math.min(TOP, Math.round(PLAIN_MEAN + SPREAD * (normal(r) + (i < n ? d : 0))))); return a; }
/** Shuffle the labels `times` times. All sums are whole numbers, so “as far apart” is decided exactly. gaps[k] = n × difference of means. */
export function shuffles(seed, scores, times) {
  const n = scores.length / 2, r = rng(seed + 7919), idx = Int32Array.from({ length: 2 * n }, (_, i) => i), total = scores.reduce((x, y) => x + y, 0), gap = (s) => 2 * s - total; let s0 = 0; for (let i = 0; i < n; i++) s0 += scores[i];
  const seen = gap(s0), gaps = new Int32Array(times); let far = 0;
  for (let k = 0; k < times; k++) { let s = 0; for (let i = 0; i < n; i++) { const j = i + Math.floor(r() * (2 * n - i)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; s += scores[idx[i]]; } gaps[k] = gap(s); if (Math.abs(gaps[k]) >= Math.abs(seen)) far++; }
  return { n, seen, gaps, far, last: times ? Array.from(idx) : null };
}

/* ── the real studies ── */
export const toD = (r) => (2 * r) / Math.sqrt(1 - r * r), toR = (d) => d / Math.sqrt(d * d + 4);
const Z = 1.959964;
/** Estimate and 95% interval in d. Correlations go through Fisher’s z. */
export function interval(q) { if (q.r === undefined) return Array.isArray(q.g) ? { d: (q.g[0] + q.g[1]) / 2 } : { d: q.g, lo: q.ci[0], hi: q.ci[1] }; const z = Math.atanh(q.r), e = Z / Math.sqrt(q.N - 3); return { d: toD(q.r), lo: toD(Math.tanh(z - e)), hi: toD(Math.tanh(z + e)) }; }
/** Two-sided chance (twice the smaller tail, at most 1) of a result at least as far out as the study’s, if the true effect were d. gate: count only results with p < .05. */
export function agree(q, d, gate = false) {
  let x, m, e; if (q.r === undefined) { x = q.g; m = d; e = (q.ci[1] - q.ci[0]) / (2 * Z); } else { x = Math.atanh(q.r); m = Math.atanh(toR(d)); e = 1 / Math.sqrt(q.N - 3); }
  let hi = cdf((m - x) / e), lo = cdf((x - m) / e);
  if (gate) { const c = Z * e, up = cdf((m - c) / e), down = cdf((-c - m) / e), all = up + down; hi = x >= c ? hi / all : (up + Math.max(0, cdf((-c - m) / e) - cdf((x - m) / e))) / all; lo = 1 - hi; }
  return Math.min(1, 2 * Math.min(hi, lo));
}

/* ── the story ── */
export const SENTENCES = STORY.flat(), WORDS = SENTENCES.join(' ').replace(/—/g, ' ').split(/\s+/).length;
/** Paragraph numbers on each page. */
export const PAGES = [[0, 1], [2, 3], [4, 5], [6, 7], [8], [9], [10], [11, 12], [13, 14, 15, 16], [17], [18], [19, 20]];
const FIRST = STORY.map((_, i) => STORY.slice(0, i).flat().length);
/** Sentence numbers by paragraph, for one page. */
export const onPage = (p) => PAGES[p].map((q) => STORY[q].map((_, i) => FIRST[q] + i));
export const pageOf = (s) => PAGES.findIndex((_, p) => onPage(p).flat().includes(s));
/** The number of the one sentence that holds these words. */
export function find(words) { const hits = SENTENCES.flatMap((s, i) => (s.includes(words) ? [i] : [])); if (hits.length !== 1) throw new Error(`${hits.length} sentences hold “${words}”`); return hits[0]; }
const at = (...a) => a.map(find);

const FREE = 'free, free, free', BODY = 'Body and soul free', WILL = 'powerful will bending', TENDER = 'tender hands', DOCTORS = 'the doctors came', LOVED = 'she had loved him', NOT = 'Often she had not', BRENTLY = 'Brently Mallard who entered', SCREEN = 'quick motion to screen', TROUBLE = 'heart trouble', PRAYER = 'quick prayer', ARMS = 'spread her arms', ELIXIR = 'very elixir', LATE = 'Richards was too late';
/** Seven stops. page counts from 0. Each option lists sentences that speak for it and against it: our choice. gap: “we are not told”. */
export const STOPS = [
  { page: 0, ask: 'How will she take the news?', opts: [{ say: 'she breaks down', yes: at('She wept at once'), no: [] }, { say: 'she cannot take it in', yes: [], no: at('paralyzed inability') }, { say: 'she stays calm', yes: [], no: at('She wept at once') }] },
  { page: 1, ask: 'Why may no one follow her?', opts: [{ say: 'to grieve alone', yes: at('a sob came up', 'weep again'), no: at(FREE) }, { say: 'to hide something', yes: at('beat it back with her will', '“Go away.'), no: at('She did not know; it was') }, { say: 'we are not told', gap: true, yes: [], no: [] }] },
  { page: 4, ask: 'What is coming to her?', opts: [{ say: 'an illness', yes: at(DOCTORS), no: at('relaxed every inch', 'I am not making myself ill') }, { say: 'a new wave of grief', yes: at('weep again'), no: at(FREE) }, { say: 'relief', yes: at(FREE, ARMS), no: [] }] },
  { page: 6, ask: 'What was the marriage like?', opts: [{ say: 'he was cruel', yes: at(WILL), no: at(TENDER) }, { say: 'kind, but it bound her', yes: at(TENDER, WILL, 'A kind intention'), no: [] }, { say: 'we are not told', gap: true, yes: [], no: at(WILL, LOVED, NOT) }] },
  { page: 9, ask: 'What will she do now?', opts: [{ say: 'tell them she is free', yes: at('feverish triumph'), no: at(DOCTORS) }, { say: 'keep it to herself', yes: at(DOCTORS), no: [] }, { say: 'something will stop her', yes: at(BRENTLY), no: [] }] },
  { page: 10, ask: 'Does she see him?', opts: [{ say: 'yes, she does', yes: at('together they descended', LATE, DOCTORS), no: at(SCREEN) }, { say: 'no, Richards hides him', yes: at(SCREEN), no: at(LATE, DOCTORS) }, { say: 'we are not told', gap: true, yes: [], no: at(LATE) }] },
  { page: 11, ask: 'What killed her?', opts: [{ say: 'joy, as the doctors say', yes: at(DOCTORS), no: at(FREE, ELIXIR) }, { say: 'losing her freedom', yes: at(BODY, PRAYER), no: at(DOCTORS) }, { say: 'the shock alone', yes: at(TROUBLE, SCREEN), no: [] }] },
];
/** The sentences up to page p that bear on option o of stop k. */
export const bearing = (k, o, p) => { const q = STOPS[k].opts[o], last = onPage(p).flat().at(-1), cut = (a) => [...a].sort((x, y) => x - y).filter((s) => s <= last); return { yes: cut(q.yes), no: cut(q.no) }; };

/** Twelve claims about the finished story. says: the sentence states it; yes: speaks for it; no: speaks against it. Our reading, printed so that it can be disputed. */
export const CLAIMS = [
  { say: 'She saw her husband come in.', says: [], yes: at('together they descended', LATE, DOCTORS), no: at(SCREEN) },
  { say: 'She died as he came in.', says: [], yes: at(SCREEN, DOCTORS), no: [] },
  { say: 'She died of joy at seeing him.', says: [], yes: at(DOCTORS), no: at(FREE, ARMS, ELIXIR) },
  { say: 'Losing her freedom killed her.', says: [], yes: at(ARMS, BODY, PRAYER), no: at(DOCTORS) },
  { say: 'She had heart trouble.', says: at(TROUBLE), yes: at(DOCTORS), no: [] },
  { say: 'She loved her husband.', says: at(LOVED), yes: at('She wept at once', TENDER), no: at(NOT) },
  { say: 'Her husband loved her.', says: at(TENDER), yes: [], no: [] },
  { say: 'He was unkind to her.', says: [], yes: at('bespoke repression', WILL), no: at(TENDER) },
  { say: 'The first news was false.', says: [], yes: at(BRENTLY, 'far from the scene'), no: at('railroad disaster', 'second telegram') },
  { say: 'Richards doubted the report.', says: [], yes: at('second telegram'), no: [] },
  { say: 'She was glad that he was dead.', says: [], yes: at(FREE, 'monstrous joy', ARMS), no: at(TENDER) },
  { say: 'Josephine knew what Louise felt.', says: [], yes: [], no: at('you will make yourself ill') },
];
/** What is left of a claim when some sentences are cut: 'stated', 'supported' (something still speaks for it) or 'bare'. */
export function standing(c, cuts = new Set()) { const left = (a) => a.filter((s) => !cuts.has(s)).length, says = left(c.says), yes = left(c.yes); return { says, yes, no: left(c.no), was: c.says.length ? 'stated' : c.yes.length ? 'supported' : 'bare', now: says ? 'stated' : yes ? 'supported' : 'bare' }; }
export const evidence = (c) => [...new Set([...c.says, ...c.yes, ...c.no])].sort((a, b) => a - b);
export { STUDIES };
