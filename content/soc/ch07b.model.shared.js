// Models for SOC 7.4, 7.5 and 7.6. No drawing here; every function is plain and testable.
import { PROJECTS } from './ch07b.data.shared.js';

/* ── small helpers ── */
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const logit = (p) => Math.log(p / (1 - p));
export const sigmoid = (x) => 1 / (1 + Math.exp(-x));
export function rng(seed) { let a = (seed * 2654435761 + 1013904223) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
/** Two-sided tail probability of a standard normal (Numerical-Recipes erfc fit, relative error below 1.2e-7). */
export function twoSided(z) { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.5 * x); return Math.min(1, t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))))); }
/** Normal quantile by bisection on twoSided; only used to place traders. */
export function quantile(u) { if (Math.abs(u - 0.5) < 1e-12) return 0; const tail = 2 * Math.min(u, 1 - u); let a = 0, b = 10; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (twoSided(m) > tail) a = m; else b = m; } return u > 0.5 ? a : -a; }

/* ── 7.4 A house that always quotes a price: Hanson's logarithmic rule in share notation. A share pays 1. ── */
export const lmsrPrice = (q, b) => sigmoid(q / b);
const softplus = (x) => (x > 0 ? x + Math.log1p(Math.exp(-x)) : Math.log1p(Math.exp(x)));
/** Money paid for moving the net number of yes-shares from q0 to q1 (negative: money received). */
export const lmsrCost = (q0, q1, b) => b * (softplus(q1 / b) - softplus(q0 / b));
export const sharesAt = (p, b) => b * logit(p);
/** One trade from price p0 to p1, told as a purchase of yes- or of no-shares. */
export function trade(p0, p1, b) { const q0 = sharesAt(p0, b), q1 = sharesAt(p1, b), d = q1 - q0, c = lmsrCost(q0, q1, b), yes = d >= 0; return { yes, shares: Math.abs(d), pay: yes ? c : c - d, ifYes: d - c, ifNo: -c }; }
/** Gain expected by a trader of belief q who pushes the price from p0 to p1; its maximum over p1 is b·D(q‖p0), at p1 = q. */
export const expectedGain = (q, p0, p1, b) => b * (q * Math.log(p1 / p0) + (1 - q) * Math.log((1 - p1) / (1 - p0)));
/** Price after spending at most `purse` in the direction of belief q. */
export function push(p0, q, purse, b) { if (q > p0) return Math.min(q, 1 - (1 - p0) * Math.exp(-purse / b)); return Math.max(q, p0 * Math.exp(-purse / b)); }
/** What the house loses if yes, if no, when the price has gone from one half to p. Never more than b ln 2. */
export const houseLoss = (p, b) => ({ yes: b * Math.log(2 * p), no: b * Math.log(2 * (1 - p)), most: b * Math.LN2 });
/** Thirty made-up visitors, in the fixed order in which they come: most fairly sure, a few strongly against. */
export const VISITORS = (() => { const r = rng(12), out = Array.from({ length: 30 }, (_, i) => (i % 10 < 7 ? 0.68 + 0.2 * r() : 0.08 + 0.2 * r())); for (let i = 29; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; })();
export const meanOf = (x) => x.reduce((a, b) => a + b, 0) / x.length;
export const middleOf = (x) => { const s = [...x].sort((a, b) => a - b), n = s.length; return (s[(n - 1) >> 1] + s[n >> 1]) / 2; };

/* ── 7.4 A market that must clear: as many shares bought as sold, all traders price takers ── */
const Z = Array.from({ length: 61 }, (_, i) => quantile((i + 0.5) / 61));
/** 61 traders. Beliefs spread around `middle` on the log-odds scale; wealth grows with belief when tilt > 0. Wealth shares sum to 1. */
export function crowd(middle, spread, tilt) { const c = logit(middle), beliefs = Z.map((z) => sigmoid(c + spread * z)), raw = Z.map((z) => Math.exp(tilt * z)), s = raw.reduce((a, b) => a + b, 0), wealth = raw.map((x) => x / s); return { beliefs, wealth, mean: meanOf(beliefs), weighted: beliefs.reduce((a, b, i) => a + b * wealth[i], 0) }; }
/** Shares of yes wanted at price p by a trader of belief q and wealth 1. Attitude: a number gamma (constant relative risk aversion; 1 = log utility) or 'purse' (risk neutral, stakes all). */
export function demand(q, p, attitude) { if (attitude === 'purse') return q > p ? 1 / p : q < p ? -1 / (1 - p) : 0; const k = ((q * (1 - p)) / ((1 - q) * p)) ** (1 / attitude); return (k - 1) / (1 - p + k * p); }
export function clearing({ beliefs, wealth }, attitude) { let a = 1e-6, b = 1 - 1e-6; const n = beliefs.length; for (let i = 0; i < 46; i++) { const p = (a + b) / 2; let x = 0; for (let j = 0; j < n; j++) x += wealth[j] * demand(beliefs[j], p, attitude); if (x > 0) a = p; else b = p; } return (a + b) / 2; }
export function sides({ beliefs, wealth }, p, attitude) { let buy = 0, sell = 0; for (let j = 0; j < beliefs.length; j++) { const x = wealth[j] * demand(beliefs[j], p, attitude); if (x > 0) buy += x; else sell -= x; } return { buy, sell }; }
/** Manski's bounds turned round: prices a fixed-purse market can show when the money-weighted mean belief is m. */
export const priceBounds = (m) => [1 - Math.sqrt(1 - m), Math.sqrt(m)];

/* ── 7.4 The record: replication markets ── */
export function pooled() { const s = (k) => PROJECTS.reduce((a, p) => a + p[k], 0), n = s('n'), w = (k) => PROJECTS.reduce((a, p) => a + p[k] * p.n, 0) / n; return { name: 'all four', n, came: s('came'), market: s('market'), survey: s('survey'), price: w('price'), belief: w('belief') }; }
export function wilson(k, n, z = 1.96) { const p = k / n, d = 1 + (z * z) / n, c = (p + (z * z) / (2 * n)) / d, h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d; return [Math.max(0, c - h), Math.min(1, c + h)]; }
/** Chi-square test of two shares (no continuity correction), as in Gordon et al.; `times` scales the counts. */
export function gapTest(a, b, n, times = 1) { const p = (a + b) / (2 * n), se = Math.sqrt((2 * p * (1 - p)) / (n * times)); return se ? twoSided((a - b) / n / se) : 1; }
/** The best single answer given to every finding, chosen in hindsight. */
export const constantCall = (p) => ({ right: Math.max(p.came, p.n - p.came), says: p.came * 2 > p.n ? 'it will replicate' : 'it will fail' });

/* ── 7.4 The record: a market against polls. A made-up race; all errors are normal, so the chances are exact. ── */
export const RACE = { result: 4, poll: 1.6 }; // SDs in points of vote share: of results around 50, and of one poll of about 1000 people
/** d days ahead; `move` = SD of the change of opinion in 100 days; `own` = share of the variance of results the market can foresee without polls. */
export function contest(d, move, own) {
  const t2 = RACE.result ** 2, n2 = RACE.poll ** 2 + (move * move * d) / 100, k = t2 / (t2 + n2), iv = own > 0 ? own / ((1 - own) * t2) : 0, S = 1 / t2 + 1 / n2 + iv, a = 1 / n2 / S, c = iv / S, m2 = iv ? 1 / iv : 0;
  // errors written as coefficients of (result, poll error, error of the market's own knowledge)
  const raw = [0, 1, 0], cut = [k - 1, k, 0], market = [a + c - 1, a, c], vars = [t2, n2, m2], v = (x) => x.reduce((s, y, i) => s + y * y * vars[i], 0), closer = (A, B) => { const u = B.map((y, i) => y - A[i]), w = B.map((y, i) => y + A[i]), uu = v(u), ww = v(w); return uu < 1e-12 * ww ? null : 0.5 + Math.asin(clamp(u.reduce((s, y, i) => s + y * w[i] * vars[i], 0) / Math.sqrt(uu * ww), -1, 1)) / Math.PI; };
  return { k, a, c, rawError: Math.sqrt(v(raw)), cutError: Math.sqrt(v(cut)), marketError: Math.sqrt(v(market)), beatsRaw: closer(market, raw), beatsCut: closer(market, cut), cutBeatsRaw: closer(cut, raw) };
}
/** One race: opinion walks backwards from the result; a poll every 5 days. Values are points above 50. */
export function oneRace(seed, move, own) { const r = rng(seed), result = RACE.result * gauss(r), hint = gauss(r), rows = []; let x = 0; for (let d = 0; d <= 200; d += 5) { if (d) x += (move / 10) * Math.sqrt(5) * gauss(r); const poll = result + x + RACE.poll * gauss(r), c = contest(d, move, own), sig = own > 0 ? result + RACE.result * Math.sqrt((1 - own) / own) * hint : 0; rows.push({ d, poll, cut: c.k * poll, market: c.a * poll + c.c * sig }); } return { result, rows }; }

/* ── 7.5 Wealth among bettors who all bet by Kelly's rule. Wealth after k wins in n races is a Bayes posterior. ── */
export const BETTORS = 100, BELIEFS = Float64Array.from({ length: BETTORS }, (_, i) => (i + 0.5) / BETTORS);
const LN = BELIEFS.map(Math.log), LM = BELIEFS.map((b) => Math.log(1 - b));
export const divergence = (a, q) => (a > 0 ? a * Math.log(a / q) : 0) + (a < 1 ? (1 - a) * Math.log((1 - a) / (1 - q)) : 0);
/** Race results, 1 = horse A. If `turn` is given, the chance becomes 1 − truth after that race. */
export function races(truth, n, seed, turn = Infinity) { const r = rng(seed), y = new Uint8Array(n); for (let i = 0; i < n; i++) y[i] = r() < (i < turn ? truth : 1 - truth) ? 1 : 0; return y; }
/** All wealth shares over time, with the price quoted before each race and the regret so far. */
export function market(y) {
  const n = y.length, N = BETTORS, wealth = new Float64Array((n + 1) * N), top = new Float64Array(n + 1), price = new Float64Array(n + 1), regret = new Float64Array(n + 1), wins = new Uint16Array(n + 1);
  for (let t = 0, k = 0; t <= n; t++) {
    if (t) k += y[t - 1]; wins[t] = k; let best = -Infinity, sum = 0, p = 0, most = 0;
    for (let i = 0; i < N; i++) { const l = k * LN[i] + (t - k) * LM[i]; if (l > best) best = l; }
    for (let i = 0; i < N; i++) sum += Math.exp(k * LN[i] + (t - k) * LM[i] - best);
    for (let i = 0; i < N; i++) { const w = Math.exp(k * LN[i] + (t - k) * LM[i] - best) / sum; wealth[t * N + i] = w; p += w * BELIEFS[i]; if (w > most) most = w; }
    price[t] = p; top[t] = most; regret[t] = Math.log(N) - Math.log(sum);
  }
  return { n, wealth, top, price, regret, wins };
}
/** Density of the Beta(k+1, n−k+1) posterior at x. */
export function betaDensity(k, n, x) { let l = Math.log(n + 1); for (let i = 1; i <= k; i++) l += Math.log((n - k + i) / i); return Math.exp(l + (k ? k * Math.log(x) : 0) + (n - k ? (n - k) * Math.log(1 - x) : 0)); }
/** Log of the wealth ratio first : second, race by race. `cost` = −ln of the share the first keeps after each race. */
export function duel(truth, a, b, n, seed, cost = 0, points = 200) { const r = rng(seed), up = Math.log(a / b) - cost, down = Math.log((1 - a) / (1 - b)) - cost, step = Math.max(1, Math.floor(n / points)), out = [[0, 0]]; let l = 0; for (let t = 1; t <= n; t++) { l += r() < truth ? up : down; if (t % step === 0 || t === n) out.push([t, l]); } return out; }
/** Chance that the second holds more than the first after n races, starting from equal wealth (exact binomial sum; ties count half). */
export function upset(truth, a, b, n, cost = 0) { const up = Math.log(a / b) - cost, down = Math.log((1 - a) / (1 - b)) - cost, lt = Math.log(truth), lf = Math.log(1 - truth); let c = 0, p = 0; for (let k = 0; k <= n; k++) { const l = k * up + (n - k) * down, q = Math.exp(c + k * lt + (n - k) * lf); if (Math.abs(l) < 1e-9) p += q / 2; else if (l < 0) p += q; c += Math.log((n - k) / (k + 1)); } return clamp(p, 0, 1); }

/* ── 7.6 Hong and Page's search on a circle ── */
export const POINTS = 2000, REACH = 12, TEAM = 10;
export const RULES = (() => { const out = []; for (let a = 1; a <= REACH; a++) for (let b = 1; b <= REACH; b++) for (let c = 1; c <= REACH; c++) if (a !== b && b !== c && a !== c) out.push([a, b, c]); return out; })();
export const setOf = (h) => [...h].sort((a, b) => a - b).join(' ');
/** Heights on the circle. gap = 1: independent and uniform. gap > 1 (our own recipe): random heights at anchors a random 1 … 2·gap − 1 points apart, straight lines between. */
export function landscape(gap, seed) {
  const r = rng(seed), V = new Float64Array(POINTS + REACH);
  if (gap <= 1) for (let i = 0; i < POINTS; i++) V[i] = 100 * r();
  else { const first = 100 * r(); let x = 0, y = first; while (x < POINTS) { let e = x + 1 + Math.floor(r() * (2 * gap - 1)), z = 100 * r(); if (e >= POINTS) { e = POINTS; z = first; } for (let i = x; i < e; i++) V[i] = y + ((z - y) * (i - x)) / (e - x); x = e; y = z; } }
  for (let i = 0; i < REACH; i++) V[POINTS + i] = V[i]; // spare copy, so that no index needs a remainder
  return V;
}
/** Where one agent stops: try the three steps in turn, move whenever the new point is higher, stop after three failures in a row. */
export function stop(V, a, b, c, p) { let fails = 0, j = 0; while (fails < 3) { const q = p + (j === 0 ? a : j === 1 ? b : c); if (V[q] > V[p]) { p = q >= POINTS ? q - POINTS : q; fails = 0; } else fails++; j = j === 2 ? 0 : j + 1; } return p; }
export function ability(V, h) { const [a, b, c] = h; let s = 0; for (let i = 0; i < POINTS; i++) s += V[stop(V, a, b, c, i)]; return s / POINTS; }
/** The team works in relay until nobody can improve. With `trail`, the points visited and who moved are recorded. */
export function relay(V, team, start, trail) { let p = start, idle = 0, k = 0; const n = team.length; while (idle < n) { const h = team[k], q = stop(V, h[0], h[1], h[2], p); if (q !== p) { if (trail) hops(V, h, p, k, trail); p = q; idle = 1; } else idle++; k = (k + 1) % n; } return p; }
function hops(V, h, p, who, trail) { let fails = 0, j = 0; while (fails < 3) { const q = p + h[j]; if (V[q] > V[p]) { p = q % POINTS; trail.push({ at: p, step: h[j], who }); fails = 0; } else fails++; j = (j + 1) % 3; } }
export function teamScore(V, team) { let s = 0; for (let i = 0; i < POINTS; i++) s += V[relay(V, team, i)]; return s / POINTS; }
export const order = (scores) => Array.from(scores, (_, i) => i).sort((a, b) => scores[b] - scores[a] || a - b);
/** The n best agents; with `distinct`, no two may have the same three steps in another order. */
export function bestTeam(ranked, distinct = false, n = TEAM) { if (!distinct) return ranked.slice(0, n).map((i) => RULES[i]); const seen = new Set(), out = []; for (const i of ranked) { const k = setOf(RULES[i]); if (!seen.has(k)) { seen.add(k); out.push(RULES[i]); if (out.length === n) break; } } return out; }
export function randomTeam(seed, n = TEAM) { const r = rng(seed), pick = new Set(); while (pick.size < n) pick.add(Math.floor(r() * RULES.length)); return [...pick].map((i) => RULES[i]); }
/** Diversity as in the paper (positions that differ) and by content (steps not shared), both averaged over pairs, 0 … 1. */
export function diversity(team) { let place = 0, share = 0, pairs = 0; for (let i = 0; i < team.length; i++) for (let j = 0; j < i; j++) { pairs++; for (let k = 0; k < 3; k++) { place += team[i][k] !== team[j][k]; share += !team[j].includes(team[i][k]); } } return { place: place / (3 * pairs), steps: share / (3 * pairs), sets: new Set(team.map(setOf)).size }; }
/** Scores of all 1,320 agents, in slices: call run(ms) until it returns true. */
export function scorer(V) { const scores = new Float64Array(RULES.length); let i = 0; return { scores, get done() { return i / RULES.length; }, run(ms = Infinity) { const t = Date.now(); while (i < RULES.length) { scores[i] = ability(V, RULES[i]); i++; if ((i & 15) === 0 && Date.now() - t >= ms) break; } return i >= RULES.length; } }; }
export function correlation(x, y) { const n = x.length, a = meanOf(Array.from(x)), b = meanOf(Array.from(y)); let xy = 0, xx = 0, yy = 0; for (let i = 0; i < n; i++) { xy += (x[i] - a) * (y[i] - b); xx += (x[i] - a) ** 2; yy += (y[i] - b) ** 2; } return xy / Math.sqrt(xx * yy); }

/* ── 7.6 The theorem, on four states a, b, c, d. Each agent sends every state to a state; d is the best. ── */
export const EXAMPLES = {
  fine: { value: [1 / 4, 1 / 2, 3 / 4, 1], text: ['1/4', '1/2', '3/4', '1'], agents: [[1, 1, 3, 3], [0, 2, 2, 3], [1, 1, 2, 3]] },
  tie: { value: [1 / 3, 2 / 3, 2 / 3, 1], text: ['1/3', '2/3', '2/3', '1'], agents: [[3, 1, 2, 3], [2, 2, 2, 3], [1, 1, 1, 3]] },
  twins: { value: [1 / 5, 2 / 5, 8 / 15, 1], text: ['1/5', '2/5', '8/15', '1'], agents: [[0, 1, 3, 3], [2, 2, 2, 3], [1, 1, 2, 3]] },
};
export const solo = (E, i) => meanOf(E.agents[i].map((s) => E.value[s]));
/** Path of a team working in the given order; stops when nobody moves, or when a state returns at the same turn (moving without gain). */
export function teamPath(E, team, start) { const path = [{ at: start }], seen = new Set(); let at = start, idle = 0, turn = 0; while (team.length && idle < team.length) { const key = `${at}|${turn}|${idle}`; if (seen.has(key)) return { path, end: at, loop: true }; seen.add(key); const next = E.agents[team[turn]][at]; if (next !== at) { path.push({ at: next, who: team[turn] }); at = next; idle = 1; } else idle++; turn = (turn + 1) % team.length; } return { path, end: at, loop: false }; }
const orders = (x) => (x.length < 2 ? [x] : x.flatMap((a, i) => orders([...x.slice(0, i), ...x.slice(i + 1)]).map((r) => [a, ...r])));
/** Mean value reached by a set of agents, over all four starts and all orders of work. */
export const setScore = (E, set) => meanOf(orders(set).flatMap((o) => [0, 1, 2, 3].map((s) => E.value[teamPath(E, o, s).end])));
export function assumptions(E) { const S = [0, 1, 2, 3], V = E.value, A = E.agents, means = A.map((_, i) => solo(E, i)), top = Math.max(...means); return { neverWorse: A.every((f) => S.every((s) => V[f[s]] >= V[s] - 1e-12 && f[f[s]] === f[s])), difficult: A.every((f) => S.some((s) => f[s] !== 3)), someoneMoves: [0, 1, 2].every((s) => A.some((f) => f[s] !== s)), someoneGains: [0, 1, 2].every((s) => A.some((f) => V[f[s]] > V[s] + 1e-12)), uniqueBest: means.filter((m) => m > top - 1e-12).length === 1, distinct: new Set(V.map((x) => x.toFixed(9))).size === 4 }; }
export const bestAgents = (E) => { const m = E.agents.map((_, i) => solo(E, i)), t = Math.max(...m); return m.flatMap((x, i) => (x > t - 1e-12 ? [i] : [])); };
/** Expected score of a team of n drawn with replacement, all three agents equally likely: sum over the sets of agents that can turn up. */
export function drawnScore(E, n) { const sets = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]], only = (m) => (m / 3) ** n; const chance = { 1: only(1), 2: only(2) - 2 * only(1), 3: 1 - 3 * only(2) + 3 * only(1) }; return sets.reduce((s, x) => s + chance[x.length] * setScore(E, x), 0); }
