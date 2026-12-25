// Models for Film, Theatre and Dance 1.8 to 1.10. No drawing here; the views are in ch01c.viz.js.
import { US_OUTPUT, PHIL } from './ch01c.data.shared.js';

/* ── 1.8 Applause (Mann, Faria, Sumpter and Krause 2013; the program is ours) ── */
export const MOST = 45, START = 2.15, STOP_SOCIAL = 0.63, STOP_OWN = 0.05, GAP = 0.28, GAP_SD = 0.09, ROWS = 3;
export const LEEDS = { sizes: [20, 20, 20, 18, 16, 13], start: [2.93, 0.33], stop: [2.6, 0.3], length: [6.1, 0.27] };
/** Seeded uniform numbers (mulberry32). */
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Seats in three rows, filled evenly from the front; neighbours sit left, right, in front or behind. */
export const seats = (n) => Array.from({ length: n }, (_, i) => ({ row: i % ROWS, col: Math.floor(i / ROWS) }));
const NEAR = new Map();
export function neighbours(n) {
  if (!NEAR.has(n)) { const s = seats(n); NEAR.set(n, s.map((a) => s.flatMap((b, j) => (Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1 ? [j] : [])))); }
  return NEAR.get(n);
}
/** Weights [everybody, neighbours] of the social cue. */
const CUE = { all: [1, 0], near: [0, 1], both: [0.5, 0.5], own: [0, 0] };
/** One applause. Times in seconds after the first clap. `list` also keeps every clap. `own` scales a person’s own wish to stop. */
export function applause({ n, start = 'all', stop = 'all', most = MOST, own = 1, seed = 1, rate = START, list = false }) {
  const r = random(seed), near = neighbours(n), on = new Uint8Array(n), first = new Float64Array(n), last = new Float64Array(n), next = new Float64Array(n), count = new Int32Array(n), pace = new Float64Array(n);
  let spare = null; const normal = () => { if (spare !== null) { const x = spare; spare = null; return x; } const u = Math.sqrt(-2 * Math.log(1 - r())), w = 2 * Math.PI * r(); spare = u * Math.sin(w); return u * Math.cos(w); };
  const [sa, sn] = CUE[start], [ta, tn] = CUE[stop], claps = list ? Array.from({ length: n }, () => []) : null;
  // starting: whoever has begun counts, whether still clapping or not, so this part can be run first
  const opener = Math.floor(r() * n); on[opener] = 1; let now = 0, k = 1;
  while (k < n) {
    let sum = 0;
    for (let i = 0; i < n; i++) { if (on[i]) { pace[i] = 0; continue; } let q = 0; if (sn) { for (const j of near[i]) q += on[j]; q /= near[i].length; } pace[i] = start === 'own' ? rate / 2 : rate * (sa * k / n + sn * q); sum += pace[i]; }
    now -= Math.log(1 - r()) / sum; let x = r() * sum, who = -1; for (let i = 0; i < n; i++) if (pace[i] > 0) { who = i; x -= pace[i]; if (x <= 0) break; }
    on[who] = 1; first[who] = now; k++;
  }
  // stopping: after every clap the person draws once
  const out = new Uint8Array(n); let gone = 0, firstStop = Infinity, lastStop = 0, total = 0; for (let i = 0; i < n; i++) next[i] = first[i];
  if (stop === 'own') { // nobody listens: each person can be run alone, in any order
    for (let i = 0; i < n; i++) { let T = first[i]; for (;;) { count[i]++; total++; if (claps) claps[i].push(T); if (r() < (STOP_OWN / own) * (count[i] / most)) break; T += Math.max(0.05, GAP + GAP_SD * normal()); } last[i] = T; if (T < firstStop) firstStop = T; if (T > lastStop) lastStop = T; } gone = n;
  }
  while (gone < n) {
    let i = -1, T = Infinity; for (let j = 0; j < n; j++) if (!out[j] && next[j] < T) { T = next[j]; i = j; }
    count[i]++; total++; if (claps) claps[i].push(T);
    let q = 0; if (tn) { for (const j of near[i]) q += out[j]; q /= near[i].length; }
    const p = STOP_SOCIAL * (ta * gone / n + tn * q) + (STOP_OWN / own) * (count[i] / most);
    if (r() < p) { out[i] = 1; gone++; last[i] = T; if (T < firstStop) firstStop = T; lastStop = T; } else next[i] = T + Math.max(0.05, GAP + GAP_SD * normal());
  }
  return { n, start: now, stop: lastStop - firstStop, firstStop, length: lastStop, claps: total / n, first, last, count, list: claps, opener };
}
/** Mean time from the first to the last starter if everybody hears everybody: 2 H(n − 1) / rate. */
export const harmonic = (m) => { let s = 0; for (let k = 1; k <= m; k++) s += 1 / k; return s; };
export const spread = (n, rate = START) => (2 * harmonic(n - 1)) / rate;
export const mean = (x) => { let s = 0; for (const v of x) s += v; return s / x.length; };
export const quantile = (sorted, q) => { const x = q * (sorted.length - 1), i = Math.floor(x); return sorted[i] + (x - i) * ((sorted[i + 1] ?? sorted[i]) - sorted[i]); };
/** Many runs of the audiences of Leeds: distributions of three intervals and the mean course of an applause, in quarters of a second. `until` is a whole number of seconds that holds the longest run, so that no run is cut. */
export function rerun({ runs = 1200, sizes = LEEDS.sizes, seed = 500, ...o }) {
  const start = new Float64Array(runs), stop = new Float64Array(runs), length = new Float64Array(runs), claps = new Float64Array(runs), all = [];
  for (let i = 0; i < runs; i++) { const a = applause({ ...o, n: sizes[i % sizes.length], seed: seed + i }); start[i] = a.start; stop[i] = a.stop; length[i] = a.length; claps[i] = a.claps; all.push(a); }
  const longest = Math.max(...length), until = longest <= 14 ? 14 : 10 * Math.ceil(longest / 10), bins = 4 * until, up = new Float64Array(bins + 1), down = new Float64Array(bins + 1);
  for (const a of all) {
    for (let j = 0; j < a.n; j++) { const u = Math.ceil(a.first[j] * 4), d = Math.ceil(a.last[j] * 4); up[u] += 1 / a.n; down[d] += 1 / a.n; }
  }
  for (let b = 0; b <= bins; b++) { up[b] = up[b] / runs + (b ? up[b - 1] : 0); down[b] = down[b] / runs + (b ? down[b - 1] : 0); }
  return { start: start.sort(), stop: stop.sort(), length: length.sort(), claps: claps.sort(), up, down, until, bins };
}
/** Lengths of many applauses, unsorted. */
export function lengths(runs, o, seed) { const x = new Float64Array(runs); for (let i = 0; i < runs; i++) x[i] = applause({ ...o, seed: seed + i }).length; return x; }
/** Share of comparisons in which the mean of m applauses for B is longer than that for A. */
export function better(a, b, m, tries, seed) {
  if (m === 1) { const s = Float64Array.from(a).sort(); let w = 0; for (const x of b) { let lo = 0, hi = s.length; while (lo < hi) { const c = (lo + hi) >> 1; if (s[c] < x) lo = c + 1; else hi = c; } w += lo; } return w / (a.length * b.length); }
  const r = random(seed); let w = 0; for (let t = 0; t < tries; t++) { let d = 0; for (let k = 0; k < m; k++) d += b[Math.floor(r() * b.length)] - a[Math.floor(r() * a.length)]; if (d > 0) w++; } return w / tries;
}

/* ── 1.9 A production as tasks and roles (invented) ── */
export const ROLES = ['director', 'dramaturg', 'designers', 'crew', 'performers', 'stage manager', 'front of house'];
/** name, days, needs, role, short name */
export const TASKS = [
  ['choose the script', 0, [], 0, 'script'], ['concept', 5, [0], 0, 'concept'], ['research', 5, [0], 1, 'research'], ['set design', 10, [1, 2], 2, 'set design'], ['costume design', 8, [1, 2], 2, 'costume design'], ['light design', 5, [3], 2, 'light design'],
  ['casting', 6, [1], 0, 'casting'], ['build costumes', 12, [4, 6], 3, 'build costumes'], ['build the set', 15, [3], 3, 'build the set'], ['rehearse', 20, [6], 4, 'rehearse'], ['prompt book', 2, [9], 5, 'prompt book'], ['cue sheet', 2, [5, 10], 5, 'cue sheet'],
  ['technical rehearsal', 3, [8, 11, 7], 5, 'technical reh.'], ['dress rehearsal', 2, [12], 4, 'dress reh.'], ['open the house', 1, [13], 6, 'open the house'],
].map(([name, days, needs, role, short], id) => ({ id, name, days, needs, role, short }));
export const AFTER = TASKS.map((t) => TASKS.filter((u) => u.needs.includes(t.id)).map((u) => u.id));
/** Everything that waits for a task, directly or not. */
export function followers(ids) { const s = new Set(), go = (i) => AFTER[i].forEach((j) => { if (!s.has(j)) { s.add(j); go(j); } }); ids.forEach(go); ids.forEach((i) => s.delete(i)); return s; }
/** Critical path with hands enough: earliest start and end, slack, day of opening. */
export function critical(extra = {}) {
  const start = [], end = [], late = []; TASKS.forEach((t) => { start[t.id] = Math.max(0, ...t.needs.map((j) => end[j])); end[t.id] = start[t.id] + t.days + (extra[t.id] ?? 0); });
  const day = Math.max(...end); for (let i = TASKS.length - 1; i >= 0; i--) late[i] = Math.min(day, ...AFTER[i].map((j) => late[j] - TASKS[j].days - (extra[j] ?? 0)));
  return { start, end, day, slack: end.map((e, i) => late[i] - e) };
}
/** Handovers: links between tasks done by different people. */
export const handovers = (who) => TASKS.reduce((s, t) => s + t.needs.filter((j) => who[TASKS[j].role] !== who[t.role]).length, 0);
/** One pair of hands per person; a handover to another person costs `cost` days. rule 'best' searches all plans, 'first' takes whatever is ready first. */
export function schedule(who, cost = 0, rule = 'best') {
  const n = TASKS.length, person = TASKS.map((t) => who[t.role]), lag = TASKS.map((t) => t.needs.map((j) => (person[j] === person[t.id] ? 0 : cost)));
  const tail = []; for (let i = n - 1; i >= 0; i--) tail[i] = Math.max(0, ...AFTER[i].map((j) => lag[j][TASKS[j].needs.indexOf(i)] + TASKS[j].days + tail[j]));
  const free = new Float64Array(8), end = new Float64Array(n), done = new Uint8Array(n), start = new Float64Array(n); let best = Infinity, keep = null, seen = 0; const memo = new Map();
  const ready = (i) => { let t = 0; const q = TASKS[i].needs; for (let k = 0; k < q.length; k++) { if (!done[q[k]]) return -1; const e = end[q[k]] + lag[i][k]; if (e > t) t = e; } return t; };
  const place = (i, t) => { start[i] = Math.max(t, free[person[i]]); end[i] = start[i] + TASKS[i].days; free[person[i]] = end[i]; done[i] = 1; };
  const slack = critical();
  const greedy = () => { for (let k = 0; k < n; k++) { let pick = -1, at = Infinity, late = 0; for (let i = 0; i < n; i++) { if (done[i]) continue; const t = ready(i); if (t < 0) continue; const l = slack.end[i] + slack.slack[i]; if (t < at || (t === at && l < late)) { pick = i; at = t; late = l; } } place(pick, at); } best = Math.max(...end); keep = { start: Array.from(start), end: Array.from(end) }; done.fill(0); end.fill(0); free.fill(0); };
  greedy(); if (rule === 'first') return { ...keep, day: best, person };
  // branch and bound: always extend the task that could start first, or one that competes with it
  const load = (p) => { let s = 0, t = Infinity; for (let i = 0; i < n; i++) if (!done[i] && person[i] === p && TASKS[i].days) { s += TASKS[i].days; if (tail[i] < t) t = tail[i]; } return s ? free[p] + s + t : 0; };
  const dive = (k, far) => {
    if (k === n) { if (far < best) { best = far; keep = { start: Array.from(start), end: Array.from(end) }; } return; }
    if (++seen > 60000) return; let low = far; for (let p = 0; p < 7; p++) low = Math.max(low, load(p)); if (low >= best) return;
    let pick = -1, soon = Infinity; const at = []; for (let i = 0; i < n; i++) { at[i] = -1; if (done[i]) continue; const t = ready(i); if (t < 0) continue; at[i] = Math.max(t, free[person[i]]); if (at[i] + tail[i] + TASKS[i].days >= best) return; if (at[i] + TASKS[i].days < soon) { soon = at[i] + TASKS[i].days; pick = i; } }
    const p = person[pick], list = []; for (let i = 0; i < n; i++) if (at[i] >= 0 && person[i] === p && (at[i] < soon || i === pick)) list.push(i); list.sort((a, b) => tail[b] + TASKS[b].days - tail[a] - TASKS[a].days);
    const key = `${done.join('')}|${free.map((x, q) => x).join()}|${end.map((e, i) => (done[i] && AFTER[i].some((j) => !done[j]) ? e : 0)).join()}`; if (memo.has(key) && memo.get(key) <= far) return; memo.set(key, far);
    for (const i of list) { const f = free[p]; place(i, at[i]); dive(k + 1, Math.max(far, end[i])); done[i] = 0; end[i] = 0; free[p] = f; }
  };
  dive(0, 0); return { ...keep, day: best, person, complete: seen <= 60000, seen };
}
export const EACH = [0, 1, 2, 3, 4, 5, 6], ONE = [0, 0, 0, 0, 0, 0, 0], THREE = [0, 0, 0, 3, 4, 5, 6];
/** Links between roles, with the number of handovers from one to the other. */
export const LINKS = (() => { const m = new Map(); TASKS.forEach((t) => t.needs.forEach((j) => { const a = TASKS[j].role, b = t.role; if (a !== b) m.set(`${a}|${b}`, (m.get(`${a}|${b}`) ?? 0) + 1); })); return [...m].map(([k, n]) => { const [a, b] = k.split('|').map(Number); return { a, b, n }; }); })();
/** Pieces of the role network once a role is taken out. */
export function pieces(gone) { const left = EACH.filter((r) => r !== gone), seen = new Set(); let n = 0; for (const r of left) { if (seen.has(r)) continue; n++; const st = [r]; seen.add(r); while (st.length) { const x = st.pop(); for (const l of LINKS) for (const [p, q] of [[l.a, l.b], [l.b, l.a]]) if (p === x && q !== gone && !seen.has(q)) { seen.add(q); st.push(q); } } } return n; }

/** Places of the boxes in the two networks, and the links as straight lines between them. Chosen so that no line passes behind a box that is not one of its ends. */
const COLUMN = [[1.5, 0], [1, 1], [2, 1], [3, 2], [0, 2], [2.35, 3], [1, 2], [0, 5], [3, 5], [1.4, 3], [1.25, 4], [1.7, 5], [1.7, 6], [1.7, 7], [1.7, 8]];
const PHONE = [[0.3, 0.07], [0.81, 0.24], [0.81, 0.5], [0.81, 0.92], [0.19, 0.45], [0.42, 0.71], [0.19, 0.92]];
export function roleMap(w, h) {
  const phone = w < 420, bw = phone ? 94 : 100, bh = 27, at = phone ? PHONE.map(([x, y]) => [x * w, y * h]) : ROLES.map((_, i) => { const a = (-90 + (360 / 7) * i) * (Math.PI / 180); return [w / 2 + (w / 2 - 58) * Math.cos(a), h / 2 + (h / 2 - 42) * Math.sin(a)]; });
  return { bw, bh, at, lines: LINKS.map((l) => { const [x1, y1] = at[l.a], [x2, y2] = at[l.b], dx = x2 - x1, dy = y2 - y1, f = Math.min(1, (bw / 2 + 4) / Math.max(1, Math.abs(dx)), (bh / 2 + 5) / Math.max(1, Math.abs(dy))); return { ...l, p: [x1 + dx * f, y1 + dy * f, x2 - dx * f, y2 - dy * f] }; }) };
}
export function taskMap(w, h) {
  const phone = w < 420, step = (h - 40) / 8, cw = phone ? (w - 64) / 3 : w / 4.05, bw = phone ? 60 : Math.min(112, cw - 12), bh = phone ? 31 : 27, at = COLUMN.map(([x, y]) => [w / 2 + (x - 1.5) * cw, 20 + y * step]);
  return { bw, bh, at, lines: TASKS.flatMap((t) => t.needs.map((a) => ({ a, b: t.id, p: [at[a][0], at[a][1] + bh / 2, at[t.id][0], at[t.id][1] - bh / 2 - 1] }))) };
}

/* ── 1.10 Costs (real terms, first year = 100) ── */
export const grow = (pct, t) => Math.pow(1 + pct / 100, t);
/** Labour cost of one unit, first year 100: wages over output per hour. Wages follow a share of the growth elsewhere. */
export const unit = (wage, own, t) => (100 * grow(wage, t)) / grow(own, t);
export const YEARS = US_OUTPUT.map((_, i) => 1950 + i), OUTPUT = US_OUTPUT;
/** Yearly growth in per cent between two years of the table. */
export const rate = (a, b) => 100 * (Math.pow(OUTPUT[b - 1950] / OUTPUT[a - 1950], 1 / (b - a)) - 1);
/** The gap per show after t years. fixed: cost that does not depend on the number of shows, in the same units, for the whole year. */
export function books({ wages, income, prices, support, supportGrowth }, t) { const cost = 100 * grow(wages, t), box = income * grow(prices, t), gift = support * grow(supportGrowth, t); return { cost, box, gift, gap: cost - box - gift }; }
/** A film: live labour grows with wages, equipment falls. */
export function film({ live, wages, fall, income, prices }, t) { const labour = live * grow(wages, t), kit = (100 - live) * grow(-fall, t); return { labour, kit, cost: labour + kit, box: income * grow(prices, t) }; }
export const SEASONS = PHIL.map((n, i) => ({ year: 1842 + i, n }));
export const season = (y) => `${y}–${String((y + 1) % 100).padStart(2, '0')}`;
