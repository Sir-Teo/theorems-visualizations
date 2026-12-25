// Models for LING 9.7 (a small sampler of dated trees) and 9.13 (dating a fixed tree by penalised likelihood). No drawing here.

/** Seeded random numbers in [0, 1), so that every run can be repeated. */
export function rng(seed) { let s = seed | 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── The model of words ──
   Each meaning has one word at a time. A word is replaced at rate `rate` per thousand years; the new word is one of K = 100 equally likely ones, so the same change twice is rare.
   table[tip][meaning] is the number of the cognate set, or -1 if the word is not known. */
export const K = 100;
/** Group the meanings that show the same pattern of agreement, since they have the same likelihood. */
export function patterns(table) {
  const seen = new Map();
  for (let m = 0; m < table[0].length; m++) {
    const code = new Map(), row = table.map((r) => { const x = r[m]; if (x < 0) return -1; if (!code.has(x)) code.set(x, code.size); return code.get(x); }), key = row.join(','), old = seen.get(key);
    if (old) old.w++; else seen.set(key, { row, k: code.size, w: 1 });
  }
  const list = [...seen.values()], start = [0]; list.forEach((p) => start.push(start.at(-1) + p.k + 1));
  return { tips: table.length, n: list.length, k: Int32Array.from(list, (p) => p.k), w: Float64Array.from(list, (p) => p.w), start: Int32Array.from(start), size: start.at(-1), code: table.map((_, t) => Int32Array.from(list, (p) => p.row[t])) };
}
/** Write into `out` the partial likelihoods of a node from its two children, each { tip } or { buf }, with d = probability of no change on the branch. */
function combine(D, out, a, da, b, db) {
  out.fill(1);
  for (let c = 0; c < 2; c++) {
    const ch = c ? b : a, d = c ? db : da, e0 = (1 - d) / K;
    if (ch.tip !== undefined) { const code = D.code[ch.tip]; for (let p = 0; p < D.n; p++) { const x = code[p]; if (x < 0) continue; const s = D.start[p], k = D.k[p]; for (let i = 0; i <= k; i++) out[s + i] *= i === x ? d + e0 : e0; } } else {
      const q = ch.buf; for (let p = 0; p < D.n; p++) { const s = D.start[p], k = D.k[p]; let sum = q[s + k] * (K - k); for (let i = 0; i < k; i++) sum += q[s + i]; const e = e0 * sum; for (let i = 0; i <= k; i++) out[s + i] *= d * q[s + i] + e; }
    }
  }
}
const total = (D, buf) => { let L = 0; for (let p = 0; p < D.n; p++) { const s = D.start[p], k = D.k[p]; let sum = buf[s + k] * (K - k); for (let i = 0; i < k; i++) sum += buf[s + i]; L += D.w[p] * Math.log(sum / K); } return L; };

/** Log likelihood of a rooted binary tree { kids: [a, b] } or { tip }, each node but the root with `len` = expected changes per meaning on the branch above it. */
export function likelihood(D, tree) { const run = (n) => { if (n.kids) { n.kids.forEach(run); n.buf ??= new Float64Array(D.size); combine(D, n.buf, n.kids[0], Math.exp(-n.kids[0].len), n.kids[1], Math.exp(-n.kids[1].len)); } }; run(tree); return total(D, tree.buf); }

/* ── A Markov chain over dated trees ──
   State: a tree whose nodes have ages (thousand years ago) and one rate. Prior: the rate has density 1/rate; the root is younger than MAX_AGE;
   `prior` = 'ages': every set of ages alike; 'root': every root age alike and, given the root, every set of ages alike.
   cal: [{ tips, mean, sd }]: the split of these tips is put in by hand, with a normal density for its age. The tips of a calibration always stay one group. */
export const MAX_AGE = 40;
export class Chain {
  constructor(D, cal, seed, { prior = 'ages', record = false } = {}) {
    Object.assign(this, { D, seed, prior, record, r: rng(seed * 7919 + 13), step: 0, accepted: 0, samples: [], trace: [] });
    this.cal = cal.map((c) => ({ mask: c.tips.reduce((s, t) => s | (1 << t), 0), mean: c.mean, sd: c.sd }));
    // Random start: join pairs at random, but finish each calibrated group first.
    const r = this.r, make = () => ({ a: new Float64Array(D.size), b: new Float64Array(D.size) }); this.nodes = [];
    let act = Array.from({ length: D.tips }, (_, tip) => ({ tip, mask: 1 << tip, t: 0 }));
    const join = (x, y, t) => { const m = make(), n = { l: x, r: y, t, mask: x.mask | y.mask, buf: m.a, alt: m.b }; x.up = n; y.up = n; this.nodes.push(n); act = act.filter((q) => q !== x && q !== y); act.push(n); return n; };
    for (const c of this.cal) for (;;) { const own = act.filter((q) => (q.mask & c.mask) === q.mask); if (own.length < 2) { if (own[0].tip === undefined) own[0].t = c.mean; break; } const i = Math.floor(r() * own.length), y = own.filter((_, j) => j !== i); const z = y[Math.floor(r() * y.length)]; join(own[i], z, Math.max(own[i].t, z.t) + 0.1); }
    let t = Math.max(...act.map((q) => q.t)); while (act.length > 1) { const i = Math.floor(r() * act.length), y = act.filter((_, j) => j !== i); t += 0.3 + r(); join(act[i], y[Math.floor(r() * y.length)], t); }
    this.root = act[0]; this.rate = 0.05 + 0.25 * r(); this.refresh(); this.ll = this.fresh; this.lp = this.logPrior(); if (record) this.trace.push(this.shot());
  }
  calc(n) { combine(this.D, n.buf, n.l, Math.exp(-this.rate * (n.t - n.l.t)), n.r, Math.exp(-this.rate * (n.t - n.r.t))); }
  /** Recompute everything, children first. */
  refresh() { const go = (n) => { if (n.tip === undefined) { go(n.l); go(n.r); this.calc(n); } }; go(this.root); this.fresh = total(this.D, this.root.buf); }
  logPrior() {
    if (this.root.t > MAX_AGE) return -Infinity; let p = -Math.log(this.rate);
    for (const n of this.nodes) if (n.t <= n.l.t || n.t <= n.r.t) return -Infinity;
    for (const c of this.cal) { const n = this.nodes.find((q) => q.mask === c.mask); if (!n) return -Infinity; p -= 0.5 * ((n.t - c.mean) / c.sd) ** 2; }
    return this.prior === 'root' ? p - (this.nodes.length - 1) * Math.log(this.root.t) : p;
  }
  /** One proposal: change something, compare, keep or go back. */
  one() {
    const r = this.r, N = this.nodes, u = r(); let undo, h = 0, from = null, what;
    if (u < 0.12) { const o = this.rate, f = Math.exp((r() - 0.5) * 0.5); this.rate *= f; h = Math.log(f); what = 'rate'; undo = () => { this.rate = o; }; } else if (u < 0.3 && this.cal.length && r() < 0.75) {
      // stretch every age that no known date holds: nodes outside the dated groups
      const f = Math.exp((r() - 0.5) * 0.45), free = N.filter((n) => !this.cal.some((c) => (n.mask & c.mask) === n.mask)), old = free.map((n) => n.t), o = this.rate; free.forEach((n) => { n.t *= f; }); this.rate /= f; h = (free.length - 1) * Math.log(f); what = 'all ages without a known date, and the rate'; undo = () => { free.forEach((n, i) => { n.t = old[i]; }); this.rate = o; };
    } else if (u < 0.3) {
      const f = Math.exp((r() - 0.5) * (this.cal.length ? 0.4 : 2)), old = N.map((n) => n.t), o = this.rate; N.forEach((n) => { n.t *= f; }); this.rate /= f; h = (N.length - 1) * Math.log(f); what = 'all ages and the rate'; undo = () => { N.forEach((n, i) => { n.t = old[i]; }); this.rate = o; };
    } else if (u < 0.72) {
      const n = N[Math.floor(r() * N.length)], lo = Math.max(n.l.t, n.r.t), o = n.t; if (n.up) n.t = lo + r() * (n.up.t - lo); else { const f = Math.exp((r() - 0.5) * 0.8); n.t = lo + (o - lo) * f; h = Math.log(f); } from = n; what = 'one age'; undo = () => { n.t = o; };
    } else {
      const c = N.filter((n) => n.up), x = c[Math.floor(r() * c.length)], pa = x.up, s = pa.l === x ? 'r' : 'l', k = r() < 0.5 ? 'l' : 'r', sib = pa[s], kid = x[k]; what = 'a branch';
      if (sib.t >= x.t) { this.step++; this.last = { what, ratio: -Infinity, kept: false }; if (this.record) this.trace.push(this.shot()); this.keep(); return; }
      const swap = (p, q) => { pa[s] = p; p.up = pa; x[k] = q; q.up = x; x.mask = x.l.mask | x.r.mask; }; swap(kid, sib); from = x; undo = () => swap(sib, kid);
    }
    const lp = this.logPrior(); let ll = -Infinity; const done = [];
    if (lp > -Infinity) { const path = []; if (from) for (let n = from; n; n = n.up) path.push(n); else { const go = (n) => { if (n.tip === undefined) { go(n.l); go(n.r); path.push(n); } }; go(this.root); } for (const n of path) { [n.buf, n.alt] = [n.alt, n.buf]; this.calc(n); done.push(n); } ll = total(this.D, this.root.buf); }
    const ratio = lp === -Infinity ? -Infinity : ll + lp - this.ll - this.lp + h, kept = Math.log(r()) < ratio;
    if (this.record) this.proposed = this.shot();
    if (kept) { this.ll = ll; this.lp = lp; this.accepted++; } else { undo(); for (const n of done) [n.buf, n.alt] = [n.alt, n.buf]; }
    this.step++; this.last = { what, ratio, kept, tried: this.proposed }; if (this.record) this.trace.push(this.shot()); this.keep();
  }
  keep() { if (this.step % THIN === 0) this.samples.push(this.shot()); }
  /** The tree as plain numbers: age and members of every split, plus rate and fit. */
  shot() { return { root: this.root.t, rate: this.rate, ll: this.ll, lp: this.lp, nodes: this.nodes.map((n) => [n.mask, n.t]), ...(this.last ?? {}) }; }
  run(to, ms = Infinity) { const t0 = ms < Infinity ? performance.now() : 0; while (this.step < to) { this.one(); if (ms < Infinity && this.step % 64 === 0 && performance.now() - t0 > ms) break; } return this.step >= to; }
}
export const THIN = 50;
/** Summary of the samples between two steps: median and 95% range of the root age and the support of each group. */
export function summary(samples) {
  const roots = samples.map((s) => s.root).sort((a, b) => a - b), q = (p) => roots[Math.min(roots.length - 1, Math.floor(p * roots.length))], sup = new Map();
  for (const s of samples) for (const [m] of s.nodes) sup.set(m, (sup.get(m) ?? 0) + 1); for (const [m, c] of sup) sup.set(m, c / samples.length);
  return { n: samples.length, lo: q(0.025), mid: q(0.5), hi: q(0.975), roots, support: (mask) => sup.get(mask) ?? 0, groups: [...sup].sort((a, b) => b[1] - a[1]) };
}

/* ── Dating a tree whose shape and branch lengths are given ──
   Penalised likelihood after Sanderson, with a penalty on the logarithm of the rate. tree: list of nodes, parents before children, { up, len, age? }: up = index of the parent (-1 for the root), len = changes per meaning on the branch above,
   age = a known age in thousand years (living languages: 0; a node without an age is dated by the method).
   For each branch the count n·len is read as Poisson with mean n·rate·time. The logarithm of the rate may differ from that of the branch above with spread `sigma`; sigma = 0 means one rate everywhere. */
export function dateTree(tree, sigma, n = 170, start = null) {
  const N = tree.length, kids = tree.map(() => []); tree.forEach((q, i) => { if (q.up >= 0) kids[q.up].push(i); });
  const clock = sigma < 1e-6, s2 = clock ? 0 : 1 / (sigma * sigma), x = tree.map((q) => Math.max(0.5, n * q.len)), free = [], slot = tree.map((q, i) => (q.age == null ? free.push(i) - 1 : -1)), F = free.length;
  // unknowns: ages of the free nodes, then the log rate at the root, then the log rate of every branch (left out for a clock)
  const V = F + 1 + (clock ? 0 : N - 1), t = new Float64Array(N), u = new Float64Array(N);
  // start: every free node between the oldest known age below it and its parent, in proportion to the changes on either side
  const guess = () => { const rate = 0.2, low = tree.map((q) => q.age ?? 0), below = tree.map(() => 0); for (let i = N - 1; i >= 0; i--) { const p = tree[i].up; if (kids[i].length) below[i] /= kids[i].length; if (p >= 0) { if (tree[p].age == null) low[p] = Math.max(low[p], low[i]); below[p] += below[i] + tree[i].len + 0.01; } }
    for (let i = 0; i < N; i++) { const p = tree[i].up; if (tree[i].age != null) t[i] = tree[i].age; else if (p < 0) t[i] = low[i] + 0.5 + below[i] / rate; else { const w = below[i] / (below[i] + tree[i].len + 0.01); t[i] = low[i] + (t[p] - low[i]) * (kids[i].length ? Math.max(0.02, w) : 0.3); } } u.fill(Math.log(rate)); };
  if (start) { t.set(start.t); u.set(start.u); tree.forEach((q, i) => { if (q.age != null) t[i] = q.age; }); } if (!start || tree.some((q, i) => q.up >= 0 && t[q.up] - t[i] < 1e-6)) guess(); if (clock) u.fill(u[0]);
  const value = (T, U) => { let f = 0; for (let i = 0; i < N; i++) { if (T[i] < 0) return -Infinity; const p = tree[i].up; if (p < 0) continue; const d = T[p] - T[i]; if (d <= 0) return -Infinity; const ub = clock ? U[0] : U[i]; f += x[i] * (Math.log(d) + ub) - n * Math.exp(ub) * d; if (!clock) f -= 0.5 * s2 * (ub - U[p]) ** 2; } return f; };
  let f = value(t, u), mu = 1e-3, it = 0; const g = new Float64Array(V), H = Array.from({ length: V }, () => new Float64Array(V)), iu = (i) => (clock ? F : F + i);
  for (; it < 200; it++) {
    g.fill(0); for (const r of H) r.fill(0);
    for (let i = 0; i < N; i++) { const p = tree[i].up; if (p < 0) continue; const d = t[p] - t[i], ub = clock ? u[0] : u[i], m = n * Math.exp(ub), a = slot[p], b = slot[i], c = iu(clock ? 0 : i), gd = x[i] / d - m, hd = x[i] / (d * d); // H holds minus the second derivative
      if (a >= 0) { g[a] += gd; H[a][a] += hd; H[a][c] += m; H[c][a] += m; } if (b >= 0) { g[b] -= gd; H[b][b] += hd; H[b][c] -= m; H[c][b] -= m; } if (a >= 0 && b >= 0) { H[a][b] -= hd; H[b][a] -= hd; }
      g[c] += x[i] - m * d; H[c][c] += m * d; if (!clock) { const q = iu(p), e = s2 * (u[i] - u[p]); g[c] -= e; g[q] += e; H[c][c] += s2; H[q][q] += s2; H[c][q] -= s2; H[q][c] -= s2; } }
    let step = null, better = false;
    for (let tries = 0; tries < 30 && !better; tries++) { step = solve(H, g, mu); if (step) { const T = Float64Array.from(t), U = Float64Array.from(u); free.forEach((i, k) => { T[i] += step[k]; if (T[i] < 0) T[i] = 0; }); if (clock) U.fill(u[0] + step[F]); else for (let i = 0; i < N; i++) U[i] += step[iu(i)]; const v = value(T, U); if (v >= f) { const gain = v - f; t.set(T); u.set(U); f = v; better = true; mu = Math.max(1e-9, mu / 6); if (gain < 1e-10) return done(); break; } } mu *= 5; }
    if (!better) break;
  }
  return done();
  function done() { const rate = tree.map((q, i) => Math.exp(clock ? u[0] : u[i])); return { t: Array.from(t), u: Array.from(u), rate, fit: f, it, root: t[0] }; }
}
/** Solve (H + mu·diag H) y = g for a symmetric H by Cholesky; null if it is not positive definite. */
function solve(H, g, mu) {
  const n = g.length, L = Array.from({ length: n }, () => new Float64Array(n)), y = new Float64Array(n);
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = H[i][j] + (i === j ? mu * (1 + H[i][i]) : 0); const a = L[i], b = L[j]; for (let k = 0; k < j; k++) s -= a[k] * b[k]; if (i === j) { if (s <= 1e-12) return null; a[i] = Math.sqrt(s); } else a[j] = s / b[j]; }
  for (let i = 0; i < n; i++) { let s = g[i]; for (let k = 0; k < i; k++) s -= L[i][k] * y[k]; y[i] = s / L[i][i]; }
  for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= L[k][i] * y[k]; y[i] = s / L[i][i]; } return y;
}

/** Build the tree for dateTree() from rows [parent, name, age], lengths (changes per 1000 meanings) and a list of languages to be read as ancestors: these get no branch of their own, but name and date the node above them. hide: a language whose date is not told. */
export function plantTree(rows, lengths, ancestors = [], hide = null) {
  const all = rows.map(([up, name, age], i) => ({ up, name: name ?? null, len: i ? lengths[i - 1] / 1000 : 0, age: name && name !== hide ? (age ?? 0) / 1000 : null })), gone = all.map((q) => ancestors.includes(q.name)), at = []; let c = 0;
  all.forEach((q, i) => { if (gone[i]) Object.assign(all[q.up], { name: q.name, age: q.age, line: true }); at[i] = gone[i] ? -1 : c++; });
  return all.filter((_, i) => !gone[i]).map((q) => ({ ...q, up: q.up < 0 ? -1 : at[q.up] }));
}

/* ── 9.7 helpers ── */
/** Edges of a sampled tree from the member sets of its groups: [age above, y above, age below, y below], y = mean place of the members. */
export function edges(nodes, tips) {
  const size = (m) => { let c = 0; for (; m; m &= m - 1) c++; return c; }, y = (m) => { let s = 0, c = 0; for (let i = 0; i < tips; i++) if ((m >> i) & 1) { s += i; c++; } return s / c; };
  const all = [...Array.from({ length: tips }, (_, i) => [1 << i, 0]), ...[...nodes].sort((a, b) => size(a[0]) - size(b[0]))], out = [];
  for (let i = 0; i < all.length - 1; i++) { const up = all.slice(Math.max(i + 1, tips)).find((q) => (q[0] & all[i][0]) === all[i][0] && q[0] !== all[i][0]); if (up) out.push([up[1], y(up[0]), all[i][1], y(all[i][0])]); } return out;
}
/** Potential scale reduction after Gelman and Rubin for two runs of the same length: near 1 when the runs cannot be told apart. */
export function rhat(a, b) { const n = Math.min(a.length, b.length), m = (q) => q.reduce((s, x) => s + x, 0) / q.length, va = (q, c) => q.reduce((s, x) => s + (x - c) ** 2, 0) / (q.length - 1), ma = m(a), mb = m(b), W = (va(a, ma) + va(b, mb)) / 2, B = ((ma - mb) ** 2) / 2; return Math.sqrt(((n - 1) / n) + B / W); }
/** How many independent draws a run is worth: n / (1 + 2 x sum of autocorrelations), summed in pairs until a pair is no longer positive (Geyer). */
export function worth(x) { const n = x.length; if (n < 8) return 1; const m = x.reduce((s, q) => s + q, 0) / n, d = x.map((q) => q - m), c0 = d.reduce((s, q) => s + q * q, 0) / n; if (!(c0 > 0)) return 1; const rho = (k) => { let s = 0; for (let i = 0; i + k < n; i++) s += d[i] * d[i + k]; return s / n / c0; }; let sum = -1; for (let k = 0; k + 1 < n; k += 2) { const pair = rho(k) + rho(k + 1); if (pair <= 0) break; sum += 2 * pair; } return Math.max(1, Math.min(n, n / Math.max(sum, 1))); }
/** Copy the words of one language into the list of another for the first n meanings of a fixed random order. */
export function borrow(table, from, into, n, seed = 5) { const r = rng(seed), order = table[0].map((_, i) => [r(), i]).sort((p, q) => p[0] - q[0]).map((p) => p[1]), out = table.map((q) => [...q]); let changed = 0; order.slice(0, n).forEach((m) => { if (out[into][m] !== table[from][m]) changed++; out[into][m] = table[from][m]; }); return { table: out, changed }; }

/* ── 9.8: how often must a word be made? ── */
/** Lines of descent that exist `when` (hundred years ago), for branches that leave the trunk at the ages `leave`. A branch that leaves exactly then can still carry the word along. The last two or more branches part from each other at the age of the last split. */
export const lines = (leave, members, when) => { const groups = new Set(members.map((b) => (leave[b] > when ? b : 'trunk'))); return groups.size; };
