// Models for SOC 8.6, 8.7, 8.8 and 8.12. No drawing here; everything is deterministic or takes a seed.
import { TABLE } from './ch08c.data.shared.js';

export function rng(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 8.6: fields of programs ── */
/** Ranking inside a field. copies[i] = how many entries of program i take part; everybody meets everybody, the own twin included. */
export function ranking(U, copies) {
  const here = copies.map((n, i) => i).filter((i) => copies[i] > 0), total = here.reduce((s, i) => s + copies[i], 0);
  return here.map((i) => ({ i, sum: here.reduce((s, j) => s + copies[j] * U[i][j], 0), points: here.reduce((s, j) => s + copies[j] * U[i][j], 0) / total, wins: here.reduce((s, j) => s + (U[i][j] > U[j][i] + 1e-9 ? copies[j] : 0), 0) }));
}
export const sorted = (rows, by) => [...rows].sort((a, b) => (by === 'wins' ? b.wins - a.wins || b.sum - a.sum : b.sum - a.sum || a.i - b.i));
/** All programs that share the first place (a tie is a difference below 1e-9 of the total). */
export function leaders(rows, by) { const key = by === 'wins' ? 'wins' : 'sum', best = Math.max(...rows.map((r) => r[key])); return rows.filter((r) => r[key] >= best - 1e-9 * Math.max(1, Math.abs(best))).map((r) => r.i); }
/** For every field size n = 2…15: in what share of the fields each program comes first (a shared first place counts in parts). */
export function allFields(by = 'points', U = TABLE) {
  const N = U.length, size = new Uint8Array(1 << N), sums = new Int32Array((1 << N) * N), count = new Array(N + 1).fill(0), first = Array.from({ length: N + 1 }, () => new Float64Array(N));
  for (let m = 1; m < 1 << N; m++) {
    const low = 31 - Math.clz32(m & -m), rest = m & (m - 1); size[m] = size[rest] + 1; let best = -1, ties = 0;
    for (let i = 0; i < N; i++) { const s = sums[rest * N + i] + (by === 'wins' ? (U[i][low] > U[low][i] ? 1 : 0) : U[i][low]); sums[m * N + i] = s; if ((m >> i) & 1) { if (s > best) { best = s; ties = 1; } else if (s === best) ties++; } }
    if (size[m] < 2) continue; count[size[m]]++; for (let i = 0; i < N; i++) if ((m >> i) & 1 && sums[m * N + i] === best) first[size[m]][i] += 1 / ties;
  }
  const total = count.reduce((a, b) => a + b, 0), all = Array.from({ length: N }, (_, i) => first.reduce((s, f) => s + f[i], 0) / total);
  return { count, total, all, share: first.map((f, n) => Array.from(f, (x) => (count[n] ? x / count[n] : 0))) };
}

/* Small rules as machines: act[state] = chance to cooperate; next(state, own move, other's move) with 1 = cooperate. Moves are those really made, errors included. */
export const RULES = [
  { name: 'Tit for tat', short: 'TFT', act: [1, 0], next: (s, me, you) => (you ? 0 : 1) },
  { name: 'Always defect', short: 'always D', act: [0], next: () => 0 },
  { name: 'Always cooperate', short: 'always C', act: [1], next: () => 0 },
  { name: 'Grudger', short: 'grudger', act: [1, 0], next: (s, me, you) => (s || !you ? 1 : 0) },
  { name: 'Win-stay, lose-shift', short: 'win-stay', act: [1, 0], next: (s, me, you) => (me === you ? 0 : 1) },
  { name: 'Tit for two tats', short: 'two tats', act: [1, 1, 0], next: (s, me, you) => (you ? 0 : Math.min(2, s + 1)) },
  { name: 'Suspicious tit for tat', short: 'suspicious', act: [1, 0], start: 1, next: (s, me, you) => (you ? 0 : 1) },
  { name: 'Random', short: 'coin toss', act: [0.5], next: () => 0 },
];
/** Expected payoff per move of a against b over a match of n moves, each move flipped by error with chance e. Exact: the chances of all pairs of states are carried along. */
export function expectedMatch(a, b, n = 200, e = 0) {
  const A = a.act.length, B = b.act.length, PAY = [[1, 5], [0, 3]]; let p = new Float64Array(A * B), ua = 0, ub = 0; p[(a.start ?? 0) * B + (b.start ?? 0)] = 1;
  const flip = (q) => q * (1 - e) + (1 - q) * e;
  for (let t = 0; t < n; t++) {
    const z = new Float64Array(A * B);
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const w = p[i * B + j]; if (!w) continue; const x = flip(a.act[i]), y = flip(b.act[j]); for (let me = 0; me < 2; me++) for (let you = 0; you < 2; you++) { const q = w * (me ? x : 1 - x) * (you ? y : 1 - y); if (!q) continue; ua += q * PAY[me][you]; ub += q * PAY[you][me]; z[a.next(i, me, you) * B + b.next(j, you, me)] += q; } }
    p = z;
  }
  return [ua / n, ub / n];
}
export function ruleTable(e = 0, n = 200, rules = RULES) { const U = rules.map(() => []); rules.forEach((a, i) => rules.forEach((b, j) => { if (j < i) return; const [x, y] = expectedMatch(a, b, n, e); U[i][j] = x; U[j][i] = y; })); return U; }

/* ── 8.7: stag hunt; payoffs are given in tenths so that ties are decided exactly ── */
export const STAG = 40;
/** Tipping point: share of stag hunters at which both choices pay the same. hare h and lone stag b, in tenths. */
export const tipping = (h, b) => (h - b) / (STAG - b);
export function normPath(x0, h, b, T, n = 240) {
  const f = (x) => x * (1 - x) * (STAG * x + b * (1 - x) - h) / 10, out = [[0, x0]], inner = 8, dt = T / n / inner; let x = x0;
  for (let i = 1; i <= n; i++) { for (let k = 0; k < inner; k++) { const a = f(x), c = f(x + (dt / 2) * a), d = f(x + (dt / 2) * c), g = f(x + dt * d); x = Math.min(1, Math.max(0, x + (dt / 6) * (a + 2 * c + 2 * d + g))); } out.push([(i * T) / n, x]); }
  return out;
}
/** What pays best against k stag hunters among the N − 1 others: 1 stag, −1 hare, 0 equal. */
export const better = (N, h, b, k) => Math.sign(STAG * k + b * (N - 1 - k) - h * (N - 1));
/** One random player at a time revises: takes the better choice, but with chance e picks blindly, half stag and half hare. */
export function chain(N, h, b, e) {
  const stag = (k) => (1 - e) * (better(N, h, b, k) + 1) / 2 + e / 2, up = new Float64Array(N + 1), down = new Float64Array(N + 1);
  for (let i = 0; i <= N; i++) { up[i] = i < N ? ((N - i) / N) * stag(i) : 0; down[i] = i > 0 ? (i / N) * (1 - stag(i - 1)) : 0; }
  return { up, down };
}
export function longRun(N, h, b, e) { const { up, down } = chain(N, h, b, e), l = [0]; for (let i = 1; i <= N; i++) l.push(l[i - 1] + Math.log(up[i - 1]) - Math.log(down[i])); const m = Math.max(...l), p = l.map((x) => Math.exp(x - m)), z = p.reduce((a, c) => a + c, 0); return p.map((x) => x / z); }
/** Mistakes needed to leave each norm: the fewest wrong choices after which the rest can follow without one. */
export function mistakes(N, h, b) { let fromHare = 1, fromStag = 1; while (better(N, h, b, fromHare) < 0) fromHare++; while (better(N, h, b, N - fromStag - 1) > 0) fromStag++; return { fromHare, fromStag }; }
/** Mean number of revisions from everybody at one norm until everybody has been at the other. */
export function waiting(N, h, b, e, from = 'stag') {
  let { up, down } = chain(N, h, b, e); if (from === 'stag') { const u = up, d = down; up = d.slice().reverse(); down = u.slice().reverse(); }
  let t = 0, step = 0; for (let i = 0; i < N; i++) { step = 1 / up[i] + (i ? (down[i] / up[i]) * step : 0); t += step; } return t;
}
/** A random history of n revisions; returns per column the lowest and highest number of stag hunters, and the share of time in each state. */
export function history(N, h, b, e, n, seed, from = 'hare', columns = 300) {
  const r = rng(seed), stag = Float64Array.from({ length: N }, (_, k) => (1 - e) * (better(N, h, b, k) + 1) / 2 + e / 2), low = new Float64Array(columns).fill(N), high = new Float64Array(columns), time = new Float64Array(N + 1); let i = from === 'stag' ? N : 0, crossed = 0, side = from === 'stag' ? 1 : -1; low[0] = high[0] = i;
  for (let t = 0; t < n; t++) { const isStag = r() * N < i, k = isStag ? i - 1 : i, takes = r() < stag[k]; if (isStag && !takes) i--; else if (!isStag && takes) i++; const c = Math.floor((t * columns) / n); if (i < low[c]) low[c] = i; if (i > high[c]) high[c] = i; time[i]++; if ((side < 0 && i === N) || (side > 0 && i === 0)) { side = -side; crossed++; } }
  return { low, high, time: Array.from(time, (x) => x / n), last: i, crossed };
}

/* ── 8.8: games on graphs ── */
const ringOf = (n) => Array.from({ length: n }, (_, i) => [(i + n - 1) % n, (i + 1) % n]);
const fromEdges = (n, edges) => { const a = Array.from({ length: n }, () => []); edges.forEach(([i, j]) => { a[i].push(j); a[j].push(i); }); return a; };
const circle = (n, r = 1, cx = 0, cy = 0, t0 = Math.PI / 2) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(t0 + (2 * Math.PI * i) / n), cy + r * Math.sin(t0 + (2 * Math.PI * i) / n)]);
function torus(L) { const at = (x, y) => ((x + L) % L) * L + ((y + L) % L), adj = [], pos = []; for (let x = 0; x < L; x++) for (let y = 0; y < L; y++) { adj.push([at(x + 1, y), at(x - 1, y), at(x, y + 1), at(x, y - 1)]); pos.push([((x - (L - 1) / 2) * 2) / L, ((y - (L - 1) / 2) * 2) / L]); } return { adj, pos }; }
function starsJoined(m, leaves) {
  const edges = [], hubs = circle(m, 0.45, 0, 0, m === 2 ? 0 : Math.PI / 2), pos = [...hubs]; for (let s = 0; s < m; s++) for (let t = 0; t < s; t++) edges.push([s, t]);
  hubs.forEach(([x, y], s) => { const out = Math.atan2(y, x), fan = m === 2 ? 2.6 : 2.4; for (let l = 0; l < leaves; l++) { const a = out + (l / (leaves - 1) - 0.5) * fan, r = m === 2 ? 0.55 : l % 2 ? 0.36 : 0.52; edges.push([s, pos.length]); pos.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } });
  return { adj: fromEdges(pos.length, edges), pos };
}
export const GRAPHS = {
  ring8: { name: 'ring of 8', adj: ringOf(8), pos: circle(8) },
  ring: { name: 'ring of 100', adj: ringOf(100), pos: circle(100) },
  grid5: { name: '5 × 5 grid', ...torus(5) },
  grid: { name: '10 × 10 grid', ...torus(10) },
  full: { name: 'all joined', adj: Array.from({ length: 10 }, (_, i) => Array.from({ length: 10 }, (_, j) => j).filter((j) => j !== i)), pos: circle(10) },
  star: { name: 'star', adj: fromEdges(11, Array.from({ length: 10 }, (_, i) => [0, i + 1])), pos: [[0, 0], ...circle(10)] },
  two: { name: 'two stars', ...starsJoined(2, 8) },
  six: { name: 'six stars', ...starsJoined(6, 20) },
};
/** weakSelection(...) for these graphs and the three rules, [gain, loss], worked out beforehand because the largest one takes half a second; the test repeats the calculation. */
export const PUSH = {"ring8":{"DB":[0.125,0.375],"IM":[0.04166666667,0.5416666667],"BD":[-0.0625,0.4375]},"ring":{"DB":[0.24,0.49],"IM":[0.1566666667,0.6566666667],"BD":[-0.005,0.495]},"grid5":{"DB":[0.085,0.46],"IM":[0.06,0.56],"BD":[-0.02,0.48]},"grid":{"DB":[0.115,0.49],"IM":[0.09,0.59],"BD":[-0.005,0.495]},"full":{"DB":[-0.04444444444,0.4],"IM":[-0.05,0.45],"BD":[-0.05,0.45]},"star":{"DB":[0,0.07438016529],"IM":[-0.04305518528,0.2044582983],"BD":[-0.3735373537,0.752802553]},"two":{"DB":[0.03974252405,0.1080333368],"IM":[-0.006289680634,0.2296984539],"BD":[-0.3736658494,0.7877282335]},"six":{"DB":[0.02684555952,0.05410763851],"IM":[0.009211480653,0.1037289369],"BD":[-0.4533351263,0.932418898]}};
export const meanDegree = (adj) => adj.reduce((s, a) => s + a.length, 0) / adj.length;
export const isRegular = (adj) => adj.every((a) => a.length === adj[0].length);
/** Chance per step, without selection, that site i takes the type of site j. */
function copying(adj, rule) { const N = adj.length, P = Array.from({ length: N }, () => new Float64Array(N)); adj.forEach((nb, i) => { if (rule === 'DB') nb.forEach((j) => { P[i][j] = 1 / (N * nb.length); }); else if (rule === 'IM') { [i, ...nb].forEach((j) => { P[i][j] = 1 / (N * (nb.length + 1)); }); } else nb.forEach((j) => { P[i][j] = 1 / (N * adj[j].length); }); }); return P; }
/** Long-run weight of each site without selection: the chance that its type ends up everywhere. */
export function siteWeight(adj, rule) { const w = adj.map((a) => (rule === 'DB' ? a.length : rule === 'IM' ? a.length + 1 : 1 / a.length)), z = w.reduce((a, b) => a + b, 0); return w.map((x) => x / z); }
/**
 * Weak selection, exact to first order for any connected graph: a single cooperator at a random site takes over with chance
 *   1/N + w (gain · b − loss · c),   payoffs averaged over neighbours, fitness 1 − w + w · payoff.
 * Method: without selection the weighted share of cooperators has no drift. Its drift at first order in w is a sum over pairs of sites,
 * and the time that pairs spend unlike follows from a linear system for the ancestors of each pair (coalescence).
 */
export function weakSelection(adj, rule) {
  const N = adj.length, P = copying(adj, rule), w = siteWeight(adj, rule), id = (i, j) => (i < j ? i * N + j : j * N + i), index = new Map(); for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) index.set(id(i, j), index.size);
  // y[i,j] = 1/N + sum over what can happen to the pair; y[i,i] = 0. Pairs with equal equations have equal solutions, so they are first sorted into classes.
  const n = index.size, rows = Array.from({ length: n }, () => ({ leave: 0, to: [] })), near1 = P.map((p) => [...p.keys()].filter((m) => p[m] > 0));
  for (const [key, r] of index) { const i = Math.floor(key / N), j = key % N, row = rows[r]; for (const [a, b] of [[i, j], [j, i]]) for (const m of near1[a]) if (m !== a) { row.leave += P[a][m]; if (m !== b) row.to.push([index.get(id(m, b)), P[a][m]]); } }
  let cls = new Int32Array(n), kinds = 1; for (;;) { const seen = new Map(), next = new Int32Array(n); for (let r = 0; r < n; r++) { const sum = new Map(); for (const [q, c] of rows[r].to) sum.set(cls[q], (sum.get(cls[q]) ?? 0) + c); const key = `${cls[r]};${Math.round(rows[r].leave * 1e11)};${[...sum].sort((x, y2) => x[0] - y2[0]).map(([k, c]) => `${k}:${Math.round(c * 1e11)}`).join()}`; if (!seen.has(key)) seen.set(key, seen.size); next[r] = seen.get(key); } cls = next; if (seen.size === kinds) break; kinds = seen.size; }
  const A = Array.from({ length: kinds }, () => new Float64Array(kinds + 1)), done = new Uint8Array(kinds); for (let r = 0; r < n; r++) { const k = cls[r]; if (done[k]) continue; done[k] = 1; A[k][k] += rows[r].leave; for (const [q, c] of rows[r].to) A[k][cls[q]] -= c; A[k][kinds] = 1 / N; }
  for (let c = 0; c < kinds; c++) { let p = c; for (let r = c + 1; r < kinds; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; const row = A[c]; for (let r = c + 1; r < kinds; r++) { const f = A[r][c] / row[c]; if (f) { const z = A[r]; for (let k = c; k <= kinds; k++) z[k] -= f * row[k]; } } }
  const sol = new Float64Array(kinds); for (let r = kinds - 1; r >= 0; r--) { let s = A[r][kinds]; for (let k = r + 1; k < kinds; k++) s -= A[r][k] * sol[k]; sol[r] = s / A[r][r]; }
  const y = Float64Array.from(cls, (k) => sol[k]);
  const Y = (i, j) => (i === j ? 0 : y[index.get(id(i, j))]);
  // drift = sum of coefficient(source j, site l) s_j s_l; payoff u_m = -c s_m + b mean of the neighbours
  let gain = 0, loss = 0; const pay = (m, j, k) => { /* k * u_m * s_j */ loss += k * -Y(m, j); adj[m].forEach((l) => { gain += (k / adj[m].length) * -Y(l, j); }); };
  if (rule === 'BD') { for (let j = 0; j < N; j++) adj[j].forEach((i) => { const k = w[i] / (N * adj[j].length); /* k (u_j - mean u)(s_j - s_i) */ pay(j, j, k); pay(j, i, -k); for (let m = 0; m < N; m++) { pay(m, j, -k / N); pay(m, i, k / N); } }); }
  else for (let i = 0; i < N; i++) { const near = rule === 'IM' ? [i, ...adj[i]] : adj[i], k = w[i] / (N * near.length); near.forEach((j) => { pay(j, j, k); near.forEach((m) => pay(m, j, -k / near.length)); }); }
  const size = Math.abs(gain) + Math.abs(loss), can = gain > 1e-9 * size; return { gain, loss, threshold: can ? loss / gain : null };
}
/** Exact step chances in a given state: site → chance to change its type. c = 1. */
export function stepChances(adj, s, b, w, rule) {
  const N = adj.length, u = adj.map((nb, i) => 1 - w + w * (-s[i] + (b * nb.reduce((t, j) => t + s[j], 0)) / nb.length)), out = new Float64Array(N);
  if (rule === 'BD') { const z = u.reduce((a, c) => a + c, 0); adj.forEach((nb, j) => nb.forEach((i) => { if (s[i] !== s[j]) out[i] += u[j] / z / nb.length; })); return out; }
  adj.forEach((nb, i) => { const near = rule === 'IM' ? [i, ...nb] : nb; let z = 0, other = 0; near.forEach((j) => { z += u[j]; if (s[j] !== s[i]) other += u[j]; }); out[i] = other / z / N; }); return out;
}
/** On a ring the cooperators stay one block, so its length is all that matters: exact at any strength. Returns the chances to grow and to shrink from each length. */
export function ringSteps(N, b, w, rule) { const adj = ringOf(N), grow = new Float64Array(N), shrink = new Float64Array(N); for (let m = 1; m < N; m++) { const s = Array.from({ length: N }, (_, i) => (i < m ? 1 : 0)), d = stepChances(adj, s, b, w, rule); for (let i = 0; i < N; i++) if (s[i]) shrink[m] += d[i]; else grow[m] += d[i]; } return { grow, shrink }; }
export function ringTakeover({ grow, shrink }) { let sum = 1, prod = 1; for (let m = 1; m < grow.length; m++) { prod *= shrink[m] / grow[m]; sum += prod; } return 1 / sum; }
/** Many runs from one cooperator; only the changes are drawn, waiting steps are skipped. */
export function ringRuns({ grow, shrink }, runs, seed) { const r = rng(seed), N = grow.length, up = Float64Array.from(grow, (g, m) => (m ? g / (g + shrink[m]) : 0)); let won = 0; for (let k = 0; k < runs; k++) { let m = 1; while (m > 0 && m < N) m += r() < up[m] ? 1 : -1; if (m === N) won++; } return won; }
/** One run on the ring site by site, for the picture: the changes [site, new type] in order. */
export function ringRun(N, b, w, rule, seed) { const adj = ringOf(N), r = rng(seed), s = new Array(N).fill(0), log = []; s[N >> 1] = 1; let count = 1; while (count > 0 && count < N && log.length < 6000) { const d = stepChances(adj, s, b, w, rule); let z = 0; for (const x of d) z += x; let t = r() * z, i = 0; while (i < N - 1 && (t -= d[i]) >= 0) i++; while (!d[i]) i--; s[i] = 1 - s[i]; count += s[i] ? 1 : -1; log.push(i); } return { changes: log, won: count === N, ended: count === 0 || count === N }; }

/* ── 8.12: the paper ── */
export function ecology(U, start, steps) { const n = U.length, rows = [Float64Array.from(start)]; for (let g = 0; g < steps; g++) { const x = rows[g], f = new Float64Array(n); let mean = 0; for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < n; j++) s += U[i][j] * x[j]; f[i] = s; mean += s * x[i]; } rows.push(x.map((q, i) => (q * f[i]) / mean)); } return rows; }
/** Payoffs per move, weighted by the chance w of another move; R = 3, P = 1, S = 0. */
export const R = 3, P = 1, S = 0;
export const against = {
  tft: (T, w) => ({ tft: R, allD: (1 - w) * T + w * P, turns: (T + w * S) / (1 + w), allC: R }),
  allD: (T, w) => ({ allD: P, tft: (1 - w) * S + w * P, turns: (P + w * S) / (1 + w), allC: S }),
};
export const needs = (T) => ({ steady: (T - R) / (T - P), turns: (T - R) / (R - S), both: Math.max((T - R) / (T - P), (T - R) / (R - S)) });
/** Share p of own meetings that a small tit-for-tat cluster needs against always-defect. */
export const clusterNeeds = (w) => ((1 - w) * (P - S)) / (R - P + (1 - w) * (P - S));
/** Scores per move when a share x plays TFT and everybody meets their own kind with extra chance p. */
export function mixedScores(x, p, w, T = 5) { const tt = p + (1 - p) * x, dd = p + (1 - p) * (1 - x); return { tft: tt * R + (1 - tt) * ((1 - w) * S + w * P), allD: dd * P + (1 - dd) * ((1 - w) * T + w * P) }; }
export function spread(x0, p, w, steps, T = 5) { const out = [x0]; let x = x0; for (let g = 0; g < steps; g++) { const f = mixedScores(x, p, w, T); x = (x * f.tft) / (x * f.tft + (1 - x) * f.allD); out.push(x); } return out; }
