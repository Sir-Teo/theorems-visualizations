// Models for PHIL 7.1, 7.2, 7.3 and 7.11. Exact probabilities by listing the equally likely cases, and seeded runs of the same rules.

/** Seeded uniform numbers in [0, 1) (mulberry32). */
export function uniforms(seed, n) {
  let a = (seed * 2654435761) >>> 0; const out = new Float64Array(n);
  for (let i = 0; i < n; i++) { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); out[i] = ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  return out;
}
const ratio = (a, b) => (b > 0 ? a / b : null);

/* ── 7.1 ── doors 1, 2, 3. Rules: 'goat' always opens another door with a goat; 'random' opens one of the other two without looking;
   'only' opens a door and offers the switch only when the first pick is right. q: chance of the higher-numbered door when free to choose. */
export const others = (pick) => [1, 2, 3].filter((d) => d !== pick);
/** What the host does. Returns the door opened (0 = none) and whether the car stands behind it. */
export function hostMove(rule, q, car, pick, u) {
  const [low, high] = others(pick), free = u < q ? high : low;
  if (rule === 'random') return { opened: free, shown: free === car };
  if (car === pick) return { opened: free, shown: false };
  return rule === 'only' ? { opened: 0, shown: false } : { opened: car === low ? high : low, shown: false };
}
/** Exact masses for first pick 1: for each door opened, the mass in which switching wins, staying wins, or the car is shown; and the mass with no offer. */
export function monty(rule, q) {
  const mass = { 0: { sw: 0, stay: 0, shown: 0, none: 0 }, 2: { sw: 0, stay: 0, shown: 0, none: 0 }, 3: { sw: 0, stay: 0, shown: 0, none: 0 } };
  for (const car of [1, 2, 3]) for (const [u, w] of [[-1, q], [2, 1 - q]]) { const m = hostMove(rule, q, car, 1, u); mass[m.opened][m.opened === 0 ? 'none' : m.shown ? 'shown' : car === 1 ? 'stay' : 'sw'] += w / 3; }
  const after = (d) => ratio(mass[d].sw, mass[d].sw + mass[d].stay), sw = mass[2].sw + mass[3].sw, stay = mass[2].stay + mass[3].stay;
  return { mass, after2: after(2), after3: after(3), offered: sw + stay, all: ratio(sw, sw + stay), sw, stay };
}
/** The same rules played n times from one list of random numbers, so that moving q changes only the rounds it touches. */
export function rounds(U, rule, q) {
  const n = U.length / 2, c = { 0: { sw: 0, stay: 0, shown: 0, none: 0 }, 2: { sw: 0, stay: 0, shown: 0, none: 0 }, 3: { sw: 0, stay: 0, shown: 0, none: 0 } };
  for (let i = 0; i < n; i++) { const car = 1 + Math.floor(3 * U[2 * i]), m = hostMove(rule, q, car, 1, U[2 * i + 1]); c[m.opened][m.opened === 0 ? 'none' : m.shown ? 'shown' : car === 1 ? 'stay' : 'sw']++; }
  return c;
}
/** 95% interval for a share x of n (Wilson). */
export function wilson(x, n, z = 1.959964) { const p = x / n, d = 1 + (z * z) / n, m = (p + (z * z) / (2 * n)) / d, h = (z / d) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [m - h, m + h]; }

/* ── 7.2 ── q: chance that a warder free to choose names B. a, b: chance that the warder answers at all if A is, or is not, the pardoned one. */
/** Every sentence that can be heard, with the mass of the worlds (A, B or C pardoned) in which it is heard. */
export function sentences(question, { q = 0.5, a = 1, b = 1 } = {}) {
  const t = 1 / 3, row = (key, say, A, B, C) => ({ key, say, A, B, C });
  let rows;
  if (question === 'A') rows = [row('B', 'B will die', t * a * q, 0, t * b), row('C', 'C will die', t * a * (1 - q), t * b, 0), row('none', 'no answer', t * (1 - a), t * (1 - b), t * (1 - b))];
  else if (question === 'C') rows = [row('B', 'B will die', t, 0, t * q), row('A', 'A will die', 0, t, t * (1 - q))];
  else if (question === 'yes') rows = [row('B', 'yes, B will die', t, 0, t), row('no', 'no, B is pardoned', 0, t, 0)];
  else rows = [row('B', 'B will die', t / 2, 0, t / 2), row('C', 'C will die', t / 2, t / 2, 0), row('Bp', 'B is pardoned', 0, t / 2, 0), row('Cp', 'C is pardoned', 0, 0, t / 2)];
  return rows.map((r) => { const p = r.A + r.B + r.C; return { ...r, p, given: p > 1e-12 ? { A: r.A / p, B: r.B / p, C: r.C / p } : null }; });
}
/** The asker's average chance after the answer: each answer weighted by how often it is heard. */
export const averageA = (rows) => rows.reduce((s, r) => s + (r.given ? r.p * r.given.A : 0), 0);

/* ── 7.3 ── */
/** Two-child families; each child is a boy with chance p, independently. how: 'search', 'elder' or 'says' (a parent of one boy and one girl says "a boy" with chance s). */
export const keepChance = (how, elder, younger, s) => { const n = elder + younger; if (how === 'elder') return elder; if (n === 2) return 1; return n === 1 ? (how === 'search' ? 1 : s) : 0; };
export function twoBoys(how, { p = 0.5, s = 0.5 } = {}) {
  let both = 0, all = 0; for (const e of [0, 1]) for (const y of [0, 1]) { const w = (e ? p : 1 - p) * (y ? p : 1 - p) * keepChance(how, e, y, s); all += w; if (e && y) both += w; }
  return { both, all, share: ratio(both, all) };
}
export function families(U, p, how, s) { const out = []; for (let i = 0; i < U.length / 3; i++) { const elder = U[3 * i] < p ? 1 : 0, younger = U[3 * i + 1] < p ? 1 : 0; out.push({ elder, younger, kept: U[3 * i + 2] < keepChance(how, elder, younger, s) }); } return out; }
/** A trait with n equally likely values for each child. Lists the 2n × 2n equally likely families and the weight with which each one is kept. */
export function traitGrid(n, how, mark = Math.min(1, n - 1)) {
  const cells = []; let both = 0, all = 0, pairs = 0, mixed = 0;
  for (let e = 0; e < 2 * n; e++) for (let y = 0; y < 2 * n; y++) { const E = e === mark, Y = y === mark; const w = how === 'elder' ? (E ? 1 : 0) : how === 'search' ? (E || Y ? 1 : 0) : (E ? 0.5 : 0) + (Y ? 0.5 : 0); if (!w) continue; const two = e < n && y < n; cells.push({ e, y, w, two }); all += w; if (two) { both += w; pairs++; } else mixed++; }
  return { cells, both, all, pairs, mixed, share: both / all };
}

/* ── 7.11 ── boxes 0 (gold, gold), 1 (silver, silver), 2 (gold, silver); g: chance that the gold drawer of the mixed box is the one opened. */
export const otherGold = (g) => 1 / (1 + g);
/** Opens n drawers. Drawers 0–5: gold, gold | silver, silver | gold, silver. Returns the counts, the last drawer and the running share of "the other is gold" among golds seen. */
export function openDrawers(U, n, g) {
  const count = [0, 0, 0, 0, 0, 0], path = []; let last = -1, seen = 0, gold = 0; const every = Math.max(1, Math.floor(n / 300));
  for (let i = 0; i < n; i++) { const box = Math.floor(3 * U[2 * i]), u = U[2 * i + 1]; last = 2 * box + (box === 2 ? (u < g ? 0 : 1) : u < 0.5 ? 0 : 1); count[last]++; if (last !== 2 && last !== 3 && last !== 5) { seen++; if (last < 2) gold++; } if (seen && (i % every === 0 || i === n - 1 || i < 40)) path.push([i + 1, gold / seen]); }
  return { count, last, seen, gold, path };
}
/** Binomial chances for k = 0 … n. */
export function binomial(n, p) { const out = new Array(n + 1).fill(0); if (p <= 0) { out[0] = 1; return out; } if (p >= 1) { out[n] = 1; return out; } let l = n * Math.log(1 - p); for (let k = 0; k <= n; k++) { out[k] = Math.exp(l); l += Math.log((n - k) / (k + 1)) + Math.log(p / (1 - p)); } return out; }
