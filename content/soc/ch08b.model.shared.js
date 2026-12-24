// Models for SOC 8.4, 8.5, 8.11 and 8.13. Pure functions, no drawing; tested in tests/wave-soc8b.test.mjs.

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 8.4 Design principles ── */
/** Share of supportive cases if, for every case against that was printed, `hidden` more stayed in the drawer. */
export const support = (row, hidden = 0) => row.pro / (row.pro + row.con * (1 + hidden));
/** Presence of a principle in the later case base: lowest and highest share the gaps allow, and the share among known cases. */
export const presence = ([gap, no, yes]) => ({ n: gap + no + yes, gap, low: yes / (gap + no + yes), high: (yes + gap) / (gap + no + yes), known: yes + no ? yes / (yes + no) : null });
/** Cells of a table {sector: [success % by number of principles 0–11, null = no case]} that break a rule.
 *  'enough': k or more principles always succeed. 'needed': fewer than k always fail. */
export function breaks(rows, kind, k) {
  const out = [];
  rows.forEach((row, r) => row.forEach((s, n) => { if (s === null) return; if (kind === 'enough' ? n >= k && s < 100 : n < k && s > 0) out.push([r, n]); }));
  return out;
}

export const COMMONS = { members: 20, seasons: 60, K: 100, r: 0.4, start: 80, gain: 10, outsiders: 20 };
export const MSY = (COMMONS.r * COMMONS.K) / 4; // largest catch that regrowth can replace
export const fineAt = (first, growth, caught) => first * growth ** caught;
/** Fines needed before the next one deters: smallest n with (percent/100)·first·growth^n ≥ gain. Whole numbers only, so equality is exact. */
export function catchesNeeded(percent, first, growth) {
  if (percent * first >= 100 * COMMONS.gain) return 0;
  if (percent === 0 || first === 0 || growth === 1) return Infinity;
  let n = 1; while (percent * fineAt(first, growth, n) < 100 * COMMONS.gain) n++; return n;
}
/** One run. cells[t][i]: 0 kept the rule, 1 broke it unseen, 2 broke it and was fined. A breach takes twice the member's quota. */
export function commons({ percent, first, growth, quota, open, seed }) {
  const C = COMMONS, R = rng(seed), q = quota / C.members, need = catchesNeeded(percent, first, growth), caught = new Array(C.members).fill(0), quit = new Array(C.members).fill(null);
  const luck = Array.from({ length: C.seasons * C.members }, R), stock = [C.start], cells = [], strangers = [], taken = []; let S = C.start, gone = null, fines = 0;
  for (let t = 1; t <= C.seasons; t++) {
    if (gone !== null) { stock.push(0); continue; }
    const row = []; let H = 0;
    for (let i = 0; i < C.members; i++) {
      const breach = caught[i] < need, seen = breach && luck[(t - 1) * C.members + i] < percent / 100;
      row.push(breach ? (seen ? 2 : 1) : 0); H += breach ? 2 * q : q;
      if (seen) { fines += fineAt(first, growth, caught[i]); caught[i]++; if (caught[i] >= need) quit[i] = t; }
    }
    const guests = open ? Math.min(t, C.outsiders) : 0; H += guests * 2 * q; strangers.push(guests); cells.push(row); taken.push(Math.min(H, S));
    const left = S - H; if (left <= 1e-9) { S = 0; gone = t; } else S = left + C.r * left * (1 - left / C.K);
    stock.push(S);
  }
  const stopped = quit.filter((x) => x !== null);
  return { stock, cells, strangers, taken, gone, need, stopped: need === 0 ? C.members : stopped.length, mean: stopped.length ? stopped.reduce((a, b) => a + b, 0) / stopped.length : null, fines };
}

/* ── 8.5 The laboratory commons ── */
export const LAB = { n: 8, a: 23, b: 0.25, w: 5, tokens: 25 }, BEST = (LAB.a - LAB.w) / (2 * LAB.b), NASH = (LAB.n * (LAB.a - LAB.w)) / ((LAB.n + 1) * LAB.b);
/** Gain of the whole group from the pool over leaving all tokens in the safe market. */
export const net = (X) => (LAB.a - LAB.w) * X - LAB.b * X * X, TOP = net(BEST), share = (X) => net(X) / TOP;
/** Gain of one player with x tokens when the others hold `rest`. */
export const own = (x, rest) => x * (LAB.a - LAB.w - LAB.b * (x + rest));
export const reply = (rest) => clamp(((LAB.a - LAB.w) / LAB.b - rest) / 2, 0, LAB.tokens);
/** One round: each of the seven others moves part of the way to the best answer to all the rest. */
export const adjust = (x, o, speed = 0.3) => o + speed * (reply(x + (LAB.n - 2) * o) - o);
/** Fines: overuse above 36 starts at `over`, a share `kept` of it is given up by promise, each fine removes a share `bite` of what is left and costs `cost`. */
export function fined({ start, kept, bite, cost }, fines) { const X = BEST + (start - BEST) * (1 - kept) * (1 - bite) ** fines; return { X, gross: share(X), net: share(X) - (fines * cost) / TOP }; }
export function bestFines(p, most) { let k = 0; for (let i = 1; i <= most; i++) if (fined(p, i).net > fined(p, k).net + 1e-12) k = i; return k; }

/* ── 8.11 Reputation ── */
/** Quality spread evenly on [low, 2]; a buyer values quality q at factor·q and pays the mean of what is on offer. */
export const offeredShare = (price, low) => clamp((Math.min(price, 2) - low) / (2 - low), 0, 1);
export const nextPrice = (price, low, factor) => (factor * (low + clamp(price, low, 2))) / 2;
export function lemons(low, factor, rounds) {
  const prices = [(factor * (low + 2)) / 2]; for (let i = 0; i < rounds; i++) prices.push(nextPrice(prices[i], low, factor));
  return { prices, limit: prices[0] >= 2 ? prices[0] : factor * low / (2 - factor) };
}
/** Chance that a seller with each record is honest = price paid, and what honest and bad sellers earn on average. accuracy, honest, fresh, rename in 0…1. */
export function feedback(accuracy, honest, fresh = 0, rename = 0) {
  const a = accuracy, h = honest, old = 1 - fresh, mix = (x, y) => (x + y > 0 ? x / (x + y) : null);
  const H = { good: old * a, none: fresh + old * (1 - a) * rename, bad: old * (1 - a) * (1 - rename) }, B = { good: old * (1 - a), none: fresh + old * a * rename, bad: old * a * (1 - rename) };
  const price = {}, mass = {}; for (const k of ['good', 'none', 'bad']) { price[k] = mix(h * H[k], (1 - h) * B[k]); mass[k] = h * H[k] + (1 - h) * B[k]; }
  const mean = (Z) => ['good', 'none', 'bad'].reduce((s, k) => s + (Z[k] ? Z[k] * price[k] : 0), 0);
  return { price, mass, honest: mean(H), bad: mean(B) };
}
/** Smallest accuracy (½ to 1) at which honest sellers earn their cost, or null. */
export function accuracyNeeded(cost, honest, fresh, rename) {
  const f = (a) => feedback(a, honest, fresh, rename).honest - cost; if (f(0.5) >= 0) return 0.5; if (f(1) < 0) return null;
  let lo = 0.5, hi = 1; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (f(m) >= 0) hi = m; else lo = m; } return hi;
}
/** Discounted sales during which the good name is missing after one reported cheat: d + d² + … + d^k (k = Infinity allowed). */
export const sales = (d, k) => (k === Infinity ? d / (1 - d) : (d * (1 - d ** k)) / (1 - d));
/** Expected loss from one cheat, in prices of one sale. */
export const cheatLoss = (premium, d, reported, k) => premium * reported * sales(d, k);

/* ── 8.13 The herder game ── */
/** Payoffs to me (my move, other's move) with an agency that fines a breach with chance right, a rule-keeper with chance wrong, and costs each herder `cost`. */
export function herders(fine, right, wrong, cost) {
  const keep = wrong * fine + cost, cheat = right * fine + cost;
  return { CC: 10 - keep, CD: -1 - keep, DC: 11 - cheat, DD: -cheat, edge: fine * (right - wrong) - 1 };
}
export function fisher(a, b, c, d) { // two-sided, 2×2 table [[a, b], [c, d]]
  const n = a + b + c + d, L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.log(i));
  const r = a + b, k = a + c, p = (x) => Math.exp(L[r] + L[n - r] + L[k] + L[n - k] - L[n] - L[x] - L[r - x] - L[k - x] - L[n - r - k + x]);
  const p0 = p(a); let s = 0; for (let x = Math.max(0, r + k - n); x <= Math.min(r, k); x++) { const q = p(x); if (q <= p0 * (1 + 1e-9)) s += q; } return Math.min(1, s);
}
export const VILLAGES = 200;
/** 200 villages: how many had the principle, and which lasted. rates in percent. */
export function villages(has, withIt, without, seed) {
  const R = rng(seed), list = Array.from({ length: VILLAGES }, (_, i) => { const p = i < Math.round((has / 100) * VILLAGES), u = R(); return { p, lasted: u < (p ? withIt : without) / 100 }; });
  const count = (p, l) => list.filter((v) => v.p === p && v.lasted === l).length, a = count(true, true), b = count(true, false), c = count(false, true), d = count(false, false);
  return { list, a, b, c, d, lasted: a + c, failed: b + d, inLasted: a + c ? a / (a + c) : null, inFailed: b + d ? b / (b + d) : null, p: fisher(a, b, c, d) };
}
export function wilson(k, n, z = 1.959964) { const p = k / n, m = 1 + (z * z) / n, c = p + (z * z) / (2 * n), w = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [Math.max(0, (c - w) / m), Math.min(1, (c + w) / m)]; }
