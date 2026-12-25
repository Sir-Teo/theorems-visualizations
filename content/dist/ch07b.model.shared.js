// Distributed Computing, chapter 7, lessons 7.5, 7.6 and 7.10: single-decree Paxos as a machine that can be searched
// completely, a duel of two proposers, a replicated log run by leaders, and Lamport's sets of ballots.

export const seeded = (seed) => { let a = (Math.imul(seed, 2654435761) ^ 0x5bd1e995) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pop = (m) => { let c = 0; for (; m; m &= m - 1) c++; return c; };

/* ── 7.5: one decision ── */
// State: one whole number per acceptor, and one for the proposers. An acceptor's number holds
//   bits 0-1  the highest ballot promised (0: none)
//   bits 2-4  its vote: 0 none, else 1 + 2(ballot - 1) + value
//   bits 5+3(b-1), three bits: its answer to "prepare b": 0 not given, 1 "no vote so far", else 1 + the vote reported
//   bits 14+2(b-1), two bits: the values it has ever voted for in ballot b
// The last number holds the values proposed in each ballot (two bits each) and, at bit 6, whether a restart has been used up.
// Messages stay on the table for ever once sent. So loss, delay and any order are covered: a lost message is one never delivered.
export const VALUES = ['a', 'b'];
export const RULES = {
  paxos: { name: 'none: Paxos', short: 'Paxos' },
  ignore: { name: 'reports are ignored', short: 'reports ignored' },
  lowest: { name: 'lowest report wins', short: 'lowest report wins' },
  nopromise: { name: 'promises not kept', short: 'promises not kept' },
  forget: { name: 'notes lost at a restart', short: 'notes lost' },
  shared: { name: 'two values, one number', short: 'two values under one number' },
};
export const setup = (o = {}) => ({ n: 3, B: 3, Q1: 2, Q2: 2, rule: 'paxos', ...o });
export const start = (S) => Array(S.n + 1).fill(0);
const promised = (r) => r & 3, voteOf = (r) => (r >> 2) & 7, answer = (r, b) => (r >> (5 + 3 * (b - 1))) & 7, ever = (r, b) => (r >> (14 + 2 * (b - 1))) & 3, sent = (t, b) => (t >> (2 * (b - 1))) & 3;
export const ballotOf = (vote) => (vote ? 1 + ((vote - 1) >> 1) : 0), valueOf = (vote) => (vote - 1) & 1;
export const acceptor = (r) => ({ promised: promised(r), vote: voteOf(r) ? { b: ballotOf(voteOf(r)), v: valueOf(voteOf(r)) } : null, answers: [1, 2, 3].map((b) => { const a = answer(r, b); return a === 0 ? null : a === 1 ? 'none' : { b: ballotOf(a - 1), v: valueOf(a - 1) }; }), ever: [1, 2, 3].map((b) => ever(r, b)) });
export const proposed = (state, b) => sent(state.at(-1), b);

/** Values the proposer of ballot b may send now, as a bit mask: over all sets of Q1 answers it could go by. */
export function allowed(S, state, b) {
  const t = state[S.n]; if (sent(t, b) && S.rule !== 'shared') return 0;
  const got = []; for (let x = 0; x < S.n; x++) { const a = answer(state[x], b); if (a) got.push(a); }
  if (got.length < S.Q1) return 0;
  let mask = 0; if (S.rule === 'ignore') mask = 3; else {
    got.sort((p, q) => p - q); // answers without a vote come first
    const silent = got.filter((a) => a === 1).length; if (silent >= S.Q1) mask = 3;
    if (S.rule === 'lowest') got.forEach((a, i) => { if (a > 1 && silent + (got.length - i) >= S.Q1) mask |= 1 << valueOf(a - 1); }); // some set of answers has a as its lowest vote
    else got.forEach((a, i) => { if (a > 1 && i + 1 >= S.Q1) mask |= 1 << valueOf(a - 1); }); // some set of answers has a as its highest vote
  }
  return mask & ~sent(t, b);
}
// A step is a small whole number: kind * 100 + b * 10 + x (or the value); kind 1 prepare read by x, 2 proposer b sends a value, 3 and 4 accept b:a and b:b read by x, 5 restart of x.
export const step = { prepare: (b, x) => 100 + 10 * b + x, propose: (b, v) => 200 + 10 * b + v, accept: (b, v, x) => 300 + 100 * v + 10 * b + x, restart: (x) => 500 + x };
export const read = (s) => { const k = Math.floor(s / 100), b = Math.floor((s % 100) / 10), x = s % 10; return k === 1 ? { kind: 'prepare', b, x } : k === 2 ? { kind: 'propose', b, v: x } : k === 5 ? { kind: 'restart', x } : { kind: 'accept', b, v: k - 3, x }; };
/** Every step that changes something now. */
export function moves(S, state) {
  const out = [], t = state[S.n];
  for (let b = 1; b <= S.B; b++) {
    for (let x = 0; x < S.n; x++) if (!answer(state[x], b) && promised(state[x]) < b) out.push(step.prepare(b, x));
    const can = allowed(S, state, b); for (let v = 0; v < 2; v++) if ((can >> v) & 1) out.push(step.propose(b, v));
    for (let v = 0; v < 2; v++) if ((sent(t, b) >> v) & 1) for (let x = 0; x < S.n; x++) if (!((ever(state[x], b) >> v) & 1) && promised(state[x]) <= b) out.push(step.accept(b, v, x));
  }
  if (S.rule === 'forget' && !(t >> 6)) for (let x = 0; x < S.n; x++) if (promised(state[x]) || voteOf(state[x])) out.push(step.restart(x));
  return out;
}
export function apply(S, state, s) {
  const m = read(s), next = state.slice(); let r = m.kind === 'propose' ? 0 : next[m.x];
  if (m.kind === 'prepare') { r |= (voteOf(r) + 1) << (5 + 3 * (m.b - 1)); if (S.rule !== 'nopromise') r = (r & ~3) | m.b; next[m.x] = r; }
  else if (m.kind === 'propose') next[S.n] |= 1 << (2 * (m.b - 1) + m.v);
  else if (m.kind === 'accept') { r |= 1 << (14 + 2 * (m.b - 1) + m.v); if (S.rule !== 'nopromise') r = (r & ~3) | m.b; if (m.b >= ballotOf(voteOf(r))) r = (r & ~28) | ((1 + 2 * (m.b - 1) + m.v) << 2); next[m.x] = r; }
  else { next[m.x] = r & ~31; next[S.n] |= 64; }
  return next;
}
/** Proposals (ballot, value) with the votes of enough acceptors. */
export function chosen(S, state) { const out = []; for (let b = 1; b <= S.B; b++) for (let v = 0; v < 2; v++) { const who = []; for (let x = 0; x < S.n; x++) if ((ever(state[x], b) >> v) & 1) who.push(x); if (who.length >= S.Q2) out.push({ b, v, who }); } return out; }
export function tally(S, state) { const out = []; for (let b = 1; b <= S.B; b++) for (let v = 0; v < 2; v++) if ((sent(state[S.n], b) >> v) & 1) { const who = []; for (let x = 0; x < S.n; x++) if ((ever(state[x], b) >> v) & 1) who.push(x); out.push({ b, v, who }); } return out; }
const verdictMask = (S, state) => chosen(S, state).reduce((m, c) => m | (1 << c.v), 0);
export const replay = (S, list) => { let q = start(S); for (const s of list) { if (!moves(S, q).includes(s)) return null; q = apply(S, q, s); } return q; };

// Acceptors are alike and so are the two values: states that differ only by such a renaming are searched once and counted with their number of copies.
const swapVote = (q) => (q === 0 ? 0 : ((q - 1) ^ 1) + 1), swapPairs = (m) => ((m & 21) << 1) | ((m & 42) >> 1);
const swapCache = new Map();
function swapRecord(r) { let s = swapCache.get(r); if (s === undefined) { s = (r & 3) | (swapVote(voteOf(r)) << 2); for (let b = 1; b <= 3; b++) { const a = answer(r, b); s |= (a > 1 ? 1 + swapVote(a - 1) : a) << (5 + 3 * (b - 1)); } s |= swapPairs(r >> 14) << 14; swapCache.set(r, s); } return s; }
const FACT = [1, 1, 2, 6, 24, 120];
const ordered = (q, n) => { for (let i = 1; i < n; i++) { const x = q[i]; let j = i - 1; while (j >= 0 && q[j] > x) { q[j + 1] = q[j]; j--; } q[j + 1] = x; } return q; };
const less = (p, q) => { for (let i = 0; i < p.length; i++) if (p[i] !== q[i]) return p[i] < q[i]; return false; };
function canon(q, n) {
  const p = ordered(q.slice(), n), s = Array(n + 1); for (let i = 0; i < n; i++) s[i] = swapRecord(q[i]); s[n] = (q[n] & 64) | swapPairs(q[n] & 63); ordered(s, n);
  const same = !less(p, s) && !less(s, p), best = less(s, p) ? s : p; let copies = FACT[n], run = 1; for (let i = 1; i <= n; i++) if (i < n && best[i] === best[i - 1]) run++; else { copies /= FACT[run]; run = 1; }
  return { q: best, copies: same ? copies : 2 * copies };
}
/** Breadth-first search in slices. more(ms) works for about that long; the result is in the fields. The search stops at the first state with two chosen values, at the end of its layer count. LIMIT lies above the largest case on the page, 605,382 classes (5 acceptors, promises not kept, Q1 = 1, Q2 = 5); past it the result is limit: true, safe: null. */
export function searcher(o, LIMIT = 700000) {
  const S = setup(o), ids = new Map(), rec = new Map(), list = [], parent = [], depth = [], copies = [], layers = [], W = { S, done: false, safe: null, states: 0, classes: 0, layers, trace: null, limit: false };
  const id = (r) => { let k = rec.get(r); if (k === undefined) { k = rec.size; rec.set(r, k); } return k; }, base = 2 ** Math.floor(46 / S.n);
  const keyOf = (q) => { let k = q[S.n]; let f = 128; for (let i = 0; i < S.n; i++) { k += f * id(q[i]); f *= base; } return k; };
  const add = (q, from, d) => { const c = canon(q, S.n), k = keyOf(c.q); if (ids.has(k)) return; ids.set(k, list.length); list.push(c.q); parent.push(from); depth.push(d); copies.push(c.copies); W.states += c.copies; W.classes++; const L = (layers[d] ??= [0, 0, 0]), m = verdictMask(S, c.q); L[m === 0 ? 0 : m === 3 ? 2 : 1] += c.copies; };
  add(start(S), -1, 0); let at = 0, bad = -1;
  const trace = (i) => { const way = []; for (let j = i; j >= 0; j = parent[j]) way.unshift(list[j]); let q = start(S); const out = []; for (let j = 1; j < way.length; j++) { const want = way[j].join(); const s = moves(S, q).find((m) => canon(apply(S, q, m), S.n).q.join() === want); out.push(s); q = apply(S, q, s); } return out; };
  W.more = (ms = 12) => { const end = performance.now() + ms; while (!W.done) { for (let k = 0; k < 64 && !W.done; k++) { if (at >= list.length) { W.done = true; W.safe = true; break; } const q = list[at]; if (verdictMask(S, q) === 3) { bad = at; W.done = true; W.safe = false; W.trace = trace(bad); layers.length = depth[bad] + 1; break; } for (const m of moves(S, q)) add(apply(S, q, m), at, depth[at] + 1); at++; if (list.length > LIMIT) { W.done = true; W.limit = true; } } if (performance.now() > end) break; } if (W.done) { ids.clear(); list.length = 0; } return W.done; };
  return W;
}
export const search = (o, limit) => { const W = searcher(o, limit); while (!W.done) W.more(1000); return W; };
/** The step in words. */
export function say(s, S, before) { const m = read(s), A = `A${(m.x ?? 0) + 1}`; if (m.kind === 'prepare') { const q = before ? voteOf(before[m.x]) : 0; return `${A} promises ${m.b}${before ? (q ? `, reports ${ballotOf(q)}:${VALUES[valueOf(q)]}` : ', no vote yet') : ''}`; } if (m.kind === 'propose') return `ballot ${m.b} proposes ${VALUES[m.v]}`; if (m.kind === 'accept') return `${A} accepts ${m.b}:${VALUES[m.v]}`; return `${A} restarts without its notes`; }

/* ── 7.5: two proposers in a duel ── */
// Time in tenths of a message delay. The acceptors that count are taken together as one majority. P1 uses odd ballot numbers, P2 even ones.
// timeout: a proposer without success so long after the start of its ballot starts a higher one (0: only when refused). adverse: the network
// holds an accept request until the rival's next prepare has overtaken it. leader: from this time on only P1 may start a ballot (0: never).
// The run stops as soon as a situation comes back: then it goes round for ever. With detect = false it is played on to the time max, for a drawing.
export function duel({ offset = 5, timeout = 0, adverse = false, leader = 0 } = {}, max = 3000, detect = true) {
  const D = 10, queue = [], msgs = [], seen = new Set(), P = [{ num: 0, phase: 'idle' }, { num: 0, phase: 'idle' }]; let seq = 0, bar = 0, ballots = 0, end = null, endless = false, held = null, now = 0, longest = D;
  const put = (t, kind, i, num, extra) => queue.push({ t, seq: seq++, kind, i, num, ...extra });
  const send = (from, i, kind, num, at, to = at + D) => { const m = { i, kind, num, t0: at, t1: to, up: from === 'P' }; msgs.push(m); longest = Math.max(longest, to - at); return m; };
  const begin = (i, t) => { if (leader && i === 1 && t >= leader) { P[1].phase = 'idle'; return; } const own = i === 0 ? 1 : 2; let k = own; while (k <= Math.max(P[i].num, P[i].heard ?? 0)) k += 2; P[i] = { num: k, phase: 'prepare', heard: k }; ballots++; send('P', i, 'prepare', k, t); put(t + D, 'prepare', i, k); if (timeout) put(t + timeout, 'timer', i, k); };
  put(0, 'begin', 0, 0); put(offset, 'begin', 1, 0);
  while (queue.length && now <= max && end === null && !endless) {
    let j = 0; for (let k = 1; k < queue.length; k++) if (queue[k].t < queue[j].t || (queue[k].t === queue[j].t && queue[k].seq < queue[j].seq)) j = k; const e = queue.splice(j, 1)[0], p = P[e.i], born = ballots; now = e.t;
    if (now > max) break;
    if (e.kind === 'begin' || ((e.kind === 'timer') && p.num === e.num && p.phase !== 'idle')) {
      begin(e.i, now);
    } else if (e.kind === 'prepare') {
      const ok = e.num > bar; if (ok) bar = e.num; send('A', e.i, ok ? 'promise' : 'refuse', e.num, now); put(now + D, ok ? 'promise' : 'refuse', e.i, e.num, { high: bar });
      if (ok && held && held.num < bar) { held.m.t1 = now + 3; longest = Math.max(longest, held.m.t1 - held.m.t0); put(now + 3, 'accept', held.i, held.num); held = null; }
    } else if (e.kind === 'promise') { if (p.num === e.num) { p.phase = 'accept'; const hold = adverse && bar === e.num && !(leader && now >= leader && P[1].phase === 'idle') && !(leader && now >= leader && e.i === 0 && !queue.some((q) => q.kind === 'prepare' && q.i === 1)), m = send('P', e.i, 'accept', e.num, now); if (hold) held = { i: e.i, num: e.num, m }; else put(now + D, 'accept', e.i, e.num); }
    } else if (e.kind === 'accept') { const ok = e.num >= bar; if (ok) end = now; else { send('A', e.i, 'refuse', e.num, now); put(now + D, 'refuse', e.i, e.num, { high: bar }); }
    } else if (e.kind === 'refuse') { p.heard = Math.max(p.heard ?? 0, e.high); if (p.num === e.num && p.phase !== 'idle') begin(e.i, now); }
    if (born !== ballots) { // a new ballot: has everything been like this before?
      const top = Math.max(P[0].num, P[1].num, bar), sig = JSON.stringify([!!leader && now >= leader, bar - top, P.map((q) => (q.phase === 'idle' ? null : [q.phase, q.num - top, (q.heard ?? 0) - top])), queue.slice().sort((a, b) => a.t - b.t || a.seq - b.seq).map((q) => [q.t - now, q.kind, q.i, q.num - top, q.high === undefined ? null : q.high - top]), held && [held.i, held.num - top]]);
      if (detect && (!leader || now >= leader)) { if (seen.has(sig)) endless = true; seen.add(sig); }
    }
  }
  if (held) held.m.t1 = Infinity; // never released: the rival has stopped
  return { msgs, ballots, end, endless, winner: end === null ? null : bar, longest, now };
}

/* ── 7.6: a new leader in front of a log ── */
// Five servers. S1 led with ballot 1 and has crashed, S5 cannot be reached; S2 leads with ballot 2 and has the promises of S2, S3, S4.
export const SLOTS = [133, 134, 135, 136, 137, 138, 139, 140, 141], OLD = { 133: 'p', 134: 'q', 135: 'r', 136: 's', 137: 't', 138: 'u', 139: 'v', 140: 'w' };
export function takeover({ s1 = true, s5 = false, at135 = 'reported', gap = 'noop', at140 = 'reported' } = {}) {
  const old = Array.from({ length: 5 }, () => ({})), now = Array.from({ length: 5 }, () => ({})), vote = (k, slot) => { old[k][slot] = OLD[slot]; };
  for (const slot of [133, 134, 138, 139]) [0, 1, 2].forEach((k) => vote(k, slot)); // known to the new leader as chosen
  vote(2, 135); vote(3, 140); for (const slot of [135, 136, 137, 140]) { if (s1) vote(0, slot); if (s5) vote(4, slot); }
  const pick = { 135: at135, 136: gap, 137: gap, 140: at140 }, put = {}; let fresh = 0;
  for (const slot of [135, 136, 137, 140]) { const c = pick[slot]; put[slot] = c === 'reported' ? OLD[slot] : c === 'noop' ? '–' : c === 'new' ? 'ABCDE'[fresh++] : null; }
  put[141] = 'ABCDE'[fresh]; for (const [slot, value] of Object.entries(put)) if (value) [1, 2, 3].forEach((k) => { now[k][slot] = value; });
  const report = {}; for (const slot of [135, 136, 137, 140]) { const who = [1, 2, 3].filter((k) => old[k][slot]); report[slot] = who; }
  const rows = SLOTS.map((slot) => { const votes = old.filter((q) => q[slot]).length, first = votes >= 3 ? OLD[slot] : null, second = put[slot] && ![133, 134, 138, 139].includes(slot) ? put[slot] : null; return { slot, votes, first, second, clash: !!(first && second && first !== second), empty: !first && !second }; });
  // The new leader knows what it was told or has chosen itself; it carries out commands in the order of the slots.
  const known = (r) => ([133, 134, 138, 139].includes(r.slot) ? OLD[r.slot] : r.second), run = []; for (const r of rows) { const c = known(r); if (!c) break; run.push([r.slot, c]); }
  const before = []; for (const r of rows) { if (!r.first) break; before.push([r.slot, r.first]); }
  return { old, now, rows, report, put, upTo: run.at(-1)[0], run, before, clashes: rows.filter((r) => r.clash).map((r) => r.slot), waiting: rows.filter((r) => known(r) && r.slot > run.at(-1)[0]).map((r) => r.slot) };
}

/** A line of leaders, each carrying m commands, with at most alpha of them under way at once. once: phase 1 once per leader; otherwise for every command. Time in message delays. */
export function reign({ n = 5, alpha = 3, m = 6, once = true, T = 18 } = {}) {
  const msgs = [], done = [], prepares = []; let t = 0, slot = 0, leader = 0;
  while (t < T) {
    if (once) { prepares.push({ t, leader }); for (let k = 0; k < n; k++) if (k !== leader) { msgs.push({ kind: 'prepare', from: leader, to: k, t0: t }); msgs.push({ kind: 'promise', from: k, to: leader, t0: t + 1 }); } t += 2; }
    for (let left = m; left > 0 && t < T;) { const w = Math.min(alpha, left); for (let i = 0; i < w; i++) { slot++; const s = t + (once ? 0 : 2); if (!once) for (let k = 0; k < n; k++) if (k !== leader) { msgs.push({ kind: 'prepare', from: leader, to: k, t0: t, slot, i }); msgs.push({ kind: 'promise', from: k, to: leader, t0: t + 1, slot, i }); }
      for (let k = 0; k < n; k++) if (k !== leader) { msgs.push({ kind: 'accept', from: leader, to: k, t0: s, slot, i }); msgs.push({ kind: 'accepted', from: k, to: leader, t0: s + 1, slot, i }); } done.push({ slot, t: s + 2, leader }); } left -= w; t += once ? 2 : 4; }
    leader = (leader + 1) % n;
  }
  return { msgs, done, prepares, perCommand: once ? (2 * (n - 1) * (m + 1)) / m : 4 * (n - 1), perReign: once ? 2 * (n - 1) * (m + 1) : 4 * (n - 1) * m, delays: once ? 2 + 2 * Math.ceil(m / alpha) : 4 * Math.ceil(m / alpha) };
}

/* ── 7.6: random runs of the whole protocol, message by message ── */
// Three servers, six slots, at most three slots ahead. Messages are lost, delayed, repeated and overtaken; leaders come and go. The run stops when two commands are chosen for one slot.
export const LOGRULES = {
  full: { name: 'all rules kept' }, skip: { name: 'phase 1 sometimes skipped' }, ignore: { name: 'reports are ignored' }, nofill: { name: 'gaps not filled' }, reuse: { name: 'own numbers forgotten' },
};
export function logRun(seed, rule = 'full', { steps = 260, n = 3, alpha = 3, slots = 6 } = {}) {
  const r = seeded(seed), int = (k) => Math.floor(r() * k), prom = Array(n).fill(0), acc = Array.from({ length: n }, () => new Map()), lead = Array(n).fill(null), know = Array.from({ length: n }, () => new Map()), votes = new Map(), chosen = new Map(), net = [], tried = Array(n).fill(0), leaders = []; let cmd = 0, clash = null, t = 0;
  for (; t < steps && !clash; t++) {
    const u = r();
    if (u < 0.06) { const i = int(n), b = (Math.floor(Math.max(prom[i], rule === 'reuse' ? 0 : tried[i]) / n) + 1) * n + i; tried[i] = b; const skip = rule === 'skip' && r() < 0.5; lead[i] = { b, ans: new Map(), ready: skip, prop: new Set() }; leaders.push({ b, i, skip, t }); for (let j = 0; j < n; j++) net.push(['P', i, j, b]); }
    else if (u < 0.1) lead[int(n)] = null;
    else if (u < 0.3) { const i = int(n), L = lead[i]; if (L?.ready) { let lo = slots + 1, free = 0; for (let s = slots; s >= 1; s--) if (!know[i].has(s)) { lo = s; if (!L.prop.has(s)) free = s; } if (free && free < lo + alpha) { L.prop.add(free); const v = `c${++cmd}`; for (let j = 0; j < n; j++) net.push(['A', i, j, L.b, free, v]); } } }
    else if (net.length) {
      const k = int(net.length), m = net[k], x = r(); if (x < 0.9) net.splice(k, 1); if (x < 0.15) continue;
      if (m[0] === 'P') { const [, i, j, b] = m; if (b > prom[j]) { prom[j] = b; net.push(['p', j, i, b, [...acc[j]]]); } }
      else if (m[0] === 'p') { const [, j, i, b, a] = m, L = lead[i]; if (L && L.b === b && !L.ready) { L.ans.set(j, new Map(a)); if (L.ans.size > n >> 1) { L.ready = true; let top = 0; for (const q of L.ans.values()) for (const s of q.keys()) top = Math.max(top, s); for (let s = 1; s <= top; s++) { let best = null; for (const q of L.ans.values()) { const e = q.get(s); if (e && (!best || e[0] > best[0])) best = e; } if (!best && rule === 'nofill') continue; const v = best ? (rule === 'ignore' ? `n${b}` : best[1]) : '–'; L.prop.add(s); for (let q = 0; q < n; q++) net.push(['A', i, q, b, s, v]); } } } }
      else { const [, , j, b, s, v] = m; if (b >= prom[j]) { prom[j] = b; acc[j].set(s, [b, v]); const key = `${s}|${b}|${v}`; if (!votes.has(key)) votes.set(key, { s, b, v, who: new Set(), t }); votes.get(key).who.add(j); if (votes.get(key).who.size > n >> 1) { if (chosen.has(s) && chosen.get(s) !== v) clash = { s, v, old: chosen.get(s), t }; else if (!chosen.has(s)) chosen.set(s, v); for (let q = 0; q < n; q++) if (r() < 0.6) know[q].set(s, v); } } }
    }
  }
  let top = 0; for (const s of chosen.keys()) top = Math.max(top, s); const gaps = []; for (let s = 1; s < top; s++) if (!chosen.has(s)) gaps.push(s);
  return { clash, chosen, votes: [...votes.values()].map((q) => ({ ...q, who: [...q.who].sort() })), gaps, leaders, steps: t, slots, n };
}

/* ── 7.10: sets of ballots ── */
// A ballot: [number, decree 0 or 1, quorum mask, voters mask (inside the quorum)].
export const PRIESTS = ['A', 'B', 'Γ', 'Δ', 'E'], DECREES = ['α', 'β'];
export const FIGURE = [[2, 0, 0b01111, 0b01000], [5, 1, 0b10111, 0b00100], [14, 0, 0b11010, 0b10010], [27, 1, 0b01101, 0b01101], [29, 1, 0b01110, 0b00010]];
/** Latest earlier ballot in which a member of the quorum voted (index), or -1. Earlier means a smaller number. */
export function latest(set, i) { let best = -1; for (let j = 0; j < set.length; j++) if (set[j][0] < set[i][0] && set[j][3] & set[i][2] && (best < 0 || set[j][0] > set[best][0])) best = j; return best; }
export function audit(set) {
  const apart = [], wrong = [], wins = []; set.forEach((x, i) => { if (!x[2]) return; if ((x[2] & x[3]) === x[2]) wins.push(i); const j = latest(set, i); if (j >= 0 && set[j][1] !== x[1]) wrong.push([i, j]); for (let k = i + 1; k < set.length; k++) if (set[k][2] && !(x[2] & set[k][2])) apart.push([i, k]); });
  return { apart, wrong, wins, b2: !apart.length, b3: !wrong.length, consistent: new Set(wins.map((i) => set[i][1])).size < 2 };
}
/** All sets of three ballots 1, 2, 3 among three priests with two decrees: 52 forms per ballot. Counts and the inconsistent ones by which condition holds. */
export function census() {
  const forms = []; for (let d = 0; d < 2; d++) for (let q = 1; q < 8; q++) for (let w = 0; w < 8; w++) if ((w & q) === w) forms.push([d, q, w]);
  const N = forms.length, box = {}; for (const k of ['11', '10', '01', '00']) box[k] = { all: 0, bad: 0, badList: [], some: [] };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
    const x = forms[i], y = forms[j], z = forms[k], b2 = x[1] & y[1] && x[1] & z[1] && y[1] & z[1] ? 1 : 0;
    const by = x[2] & y[1] ? x[0] === y[0] : true, bz = y[2] & z[1] ? y[0] === z[0] : x[2] & z[1] ? x[0] === z[0] : true, b3 = by && bz ? 1 : 0;
    let m = 0; if (x[1] === x[2]) m |= 1 << x[0]; if (y[1] === y[2]) m |= 1 << y[0]; if (z[1] === z[2]) m |= 1 << z[0];
    const c = box[`${b2}${b3}`], code = (i * N + j) * N + k; c.all++; if (m === 3) { c.bad++; c.badList.push(code); } else if (c.all % 89 === 1) c.some.push(code);
  }
  return { forms, box, total: N ** 3 };
}
export const decode = (forms, code) => { const N = forms.length, at = [Math.floor(code / N / N), Math.floor(code / N) % N, code % N]; return at.map((i, b) => [b + 1, forms[i][0], forms[i][1], forms[i][2]]); };

/** The six steps of one ballot in the Chamber: a priest acts within p minutes of the event, a messenger needs at most m minutes. Four priests besides the president, who counts for one of the three votes needed: the first two answers are enough. exact: always the longest times. */
export function sixSteps({ p = 7, m = 4, seed = 1, exact = true } = {}) {
  const n = 4, r = seeded(seed), w = (k) => (exact ? k : k * r()), msgs = [], acts = [];
  // The clock starts when the first message leaves. A round: messages out, each priest acts, answers come back.
  const round = (sentAt, there, back) => { const answers = []; for (let q = 0; q < n; q++) { const a = sentAt + w(m), b = a + w(p); msgs.push({ q, down: true, t0: sentAt, t1: a, ...there }); acts.push({ who: q, t0: a, t1: b, step: back.step }); if (back.name) { const c = b + w(m); msgs.push({ q, down: false, t0: b, t1: c, ...back }); answers.push(c); } else answers.push(b); } return answers.sort((a, b) => a - b); };
  const president = (t, step) => { const u = t + w(p); acts.push({ who: 'P', t0: t, t1: u, step }); return u; };
  acts.push({ who: 'P', t0: 0, t1: 0, step: 1 }); const one = president(round(0, { step: 1, name: 'NextBallot' }, { step: 2, name: 'LastVote' })[1], 3), two = president(round(one, { step: 3, name: 'BeginBallot' }, { step: 4, name: 'Voted' })[1], 5), last = round(two, { step: 5, name: 'Success' }, { step: 6 }).at(-1);
  return { msgs, acts, one, two, last };
}
export const budget = (p, m) => ({ reply: 2 * (p + m), ballot: 5 * (p + m), all: 9 * (p + m) });
