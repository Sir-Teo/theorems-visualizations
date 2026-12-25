// Models for DIST 7.7 (Raft leader election), 7.8 (Raft log replication) and 7.9 (chain replication). No drawing here.
export const range = (n) => Array.from({ length: n }, (_, i) => i);
/** Seeded random numbers in [0, 1) (mulberry32). */
export const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ── 7.7: one round of an election ── */
/** Chance that nobody gets a majority of n servers in one round, when s of them are alive, time-outs are uniform and a message takes the share l of their range: P(Binomial(s, l) ≥ s − ⌊n/2⌋). */
export function splitLaw(n, s, l) {
  const need = s - Math.floor(n / 2); if (need <= 0) return 1; if (l >= 1) return 1; if (l <= 0) return 0;
  let term = (1 - l) ** s, below = 0; for (let k = 0; k < need; k++) { below += term; term *= ((s - k) / (k + 1)) * (l / (1 - l)); } // term = P(exactly k)
  return Math.max(0, 1 - below);
}
/** Play one round by its messages: at[i] is the time-out of live server i, every message takes l. Returns votes[i], the server that i votes for. */
export function playRound(at, l) {
  const order = at.map((_, i) => i).sort((a, b) => at[a] - at[b]), votes = Array(at.length).fill(-1), stands = Array(at.length).fill(false);
  // a server that hears a request before its own time-out votes for the sender that reached it first
  for (const i of order) { let from = -1, when = Infinity; for (const c of order) if (stands[c] && at[c] + l < when) { when = at[c] + l; from = c; } if (from >= 0 && when <= at[i]) votes[i] = from; else { stands[i] = true; votes[i] = i; } }
  const tally = at.map((_, c) => votes.filter((x) => x === c).length); return { votes, stands, tally, first: order[0] };
}
export const drawTimes = (s, seed) => { const r = seeded(seed * 7919 + 13); return range(s).map(() => r()); };
/** A random round that ends without a leader, drawn directly from the conditional law, however rare it is. The count k of the law is drawn first, among the values that fail; given k, the first time-out has a power law,
    k more servers follow within l (for k = s all of them, with a first time-out in the last share l of the range), and the rest come later. */
export function failedTimes(n, s, l, seed) {
  const r = seeded(seed * 7919 + 17), low = Math.max(0, s - Math.floor(n / 2)), p = range(s + 1).map((k) => { let c = 1; for (let i = 0; i < k; i++) c *= (s - i) / (i + 1); return k < low ? 0 : c * l ** k * (1 - l) ** (s - k); });
  let x = r() * p.reduce((a, b) => a + b, 0), k = low; while (k < s && (x -= p[k]) > 0) k++;
  const t0 = k === s ? 1 - l * r() ** (1 / s) : (1 - l) * (1 - r() ** (1 / (s - k))), at = [t0]; for (let i = 1; i < s; i++) at.push(k === s ? t0 + (1 - t0) * r() : i <= k ? t0 + l * r() : t0 + l + (1 - t0 - l) * r());
  for (let i = s - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [at[i], at[j]] = [at[j], at[i]]; } return at;
}
/** Among `runs` random rounds, how many end without a majority of n? */
export function splitCount(n, s, l, runs, seed) { const r = seeded(seed), need = Math.floor(n / 2) + 1; let bad = 0; const at = Array(s); for (let k = 0; k < runs; k++) { for (let i = 0; i < s; i++) at[i] = r(); if (Math.max(...playRound(at, l).tally) < need) bad++; } return bad; }

/* ── 7.7: the whole outage ── */
/** Time from the crash to the first message of a new leader, in ms. s of n servers live; time-outs uniform on [base, base + spread]; one-way delay fixed.
    The first `short` live servers have an older log, so the others refuse them. The leader dies at a random moment after its last heartbeat (one every base/2). */
export function outage({ n = 5, s = 4, base = 150, spread, delay, short = 2, cap = 1e6 }, r) {
  const crash = (r() * base) / 2, term = Array(s).fill(0), voted = Array(s).fill(false), votes = Array(s).fill(0), stands = Array(s).fill(false), due = range(s).map(() => base + r() * spread), mail = []; // mail in order of arrival, since every message takes the same time
  let head = 0, terms = 0;
  for (;;) {
    let i = 0; for (let k = 1; k < s; k++) if (due[k] < due[i]) i = k;
    if (head < mail.length && mail[head].t <= due[i]) {
      const m = mail[head++], j = m.to;
      if (m.ask) {
        if (m.term > term[j]) { term[j] = m.term; voted[j] = false; stands[j] = false; }
        if (m.term === term[j] && !voted[j] && !(m.from < short && j >= short)) { voted[j] = true; due[j] = m.t + base + r() * spread; mail.push({ t: m.t + delay, to: m.from, from: j, term: m.term, ask: false }); }
      } else if (stands[j] && term[j] === m.term && ++votes[j] === Math.floor(n / 2) + 1) return { time: m.t + delay - crash, terms };
    } else {
      const t = due[i]; if (t > cap) return { time: cap, terms }; term[i]++; terms = Math.max(terms, term[i]); voted[i] = true; stands[i] = true; votes[i] = 1; due[i] = t + base + r() * spread;
      for (let j = 0; j < s; j++) if (j !== i) mail.push({ t: t + delay, to: j, from: i, term: term[i], ask: true });
    }
  }
}
export const quantile = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(q * sorted.length) - 1))];
export function outages(o, runs, seed) { const r = seeded(seed), t = new Float64Array(runs); for (let k = 0; k < runs; k++) t[k] = outage(o, r).time; return t.sort(); }

/* ── 7.7: one vote a term ── */
export const VOTERS = 5, VOTE_TERMS = 3;
/** State: term and vote as each server remembers them, the votes each candidate holds, and what really happened: cast[term][voter] = candidates, led[term] = leaders. */
export const voteStart = () => ({ term: Array(VOTERS).fill(0), vote: Array(VOTERS).fill(-1), has: Array(VOTERS).fill(0), stands: Array(VOTERS).fill(false), cast: range(VOTE_TERMS).map(() => Array(VOTERS).fill(0)), led: Array(VOTE_TERMS).fill(0) });
const bit = (i) => 1 << i;
export const ones = (x) => { let k = 0; while (x) { x &= x - 1; k++; } return k; };
/** Moves: 0–4 "server i times out", 5–9 "server i restarts", 10 + 5i + j "candidate i asks j". Returns the new state, or null when the move does not exist now. */
export function voteStep(st, m, { need = 3, disk = true } = {}) {
  const S = { term: [...st.term], vote: [...st.vote], has: [...st.has], stands: [...st.stands], cast: st.cast.map((c) => [...c]), led: [...st.led] };
  const count = (i) => { if (S.stands[i] && ones(S.has[i]) >= need) S.led[S.term[i] - 1] |= bit(i); };
  if (m < 5) { if (S.term[m] >= VOTE_TERMS) return null; S.term[m]++; S.vote[m] = m; S.has[m] = bit(m); S.stands[m] = true; S.cast[S.term[m] - 1][m] |= bit(m); count(m); return S; }
  if (m < 10) { const i = m - 5; if (!S.term[i]) return null; S.stands[i] = false; S.has[i] = 0; if (!disk) { S.term[i] = 0; S.vote[i] = -1; } return S; }
  const i = Math.floor((m - 10) / 5), j = (m - 10) % 5, t = S.term[i]; if (i === j || !S.stands[i] || S.has[i] & bit(j)) return null;
  if (t < S.term[j]) { S.term[i] = S.term[j]; S.vote[i] = -1; S.stands[i] = false; S.has[i] = 0; return S; } // the answer carries a higher term: the candidate gives up
  if (t > S.term[j]) { S.term[j] = t; S.vote[j] = -1; S.stands[j] = false; S.has[j] = 0; }
  if (S.vote[j] === -1 || S.vote[j] === i) { S.vote[j] = i; S.cast[t - 1][j] |= bit(i); S.has[i] |= bit(j); count(i); }
  return S;
}
export const twoLeaders = (S) => S.led.findIndex((x) => ones(x) > 1) + 1; // the first term with two leaders, or 0
/** Shortest ways to two leaders in one term, found by breadth-first search (the test repeats it). Key: votes needed; the second list is for votes that are not kept on disk. For 5 votes the length follows by counting: every server votes twice, so all must restart. */
export const VOTE_FAULTS = {
  2: [[0, 1, 12, 18], [0, 1, 12, 18]], 3: [null, [0, 11, 12, 7, 3, 27, 29]], 4: [null, [0, 11, 12, 13, 6, 7, 8, 4, 31, 32, 33]], 5: [null, [0, 11, 12, 13, 14, 5, 6, 7, 8, 9, 1, 15, 17, 18, 19]],
};

/* ── 7.8: Raft's logs ── */
export const RULES = {
  raft: { name: 'Raft as it is' },
  count: { name: 'commit old terms by counting', anyTerm: true },
  blind: { name: 'vote without comparing logs', vote: 'none' },
  long: { name: 'the longer log wins the vote', vote: 'length' },
  nocheck: { name: 'copy without the check', unchecked: true },
};
export const MAXTERM = 9, MAXLOG = 8;
export const raftStart = (n, log = []) => ({ n, term: Array(n).fill(log.at(-1) ?? 0), vote: Array(n).fill(-1), lead: Array(n).fill(false), cut: Array(n).fill(false), log: range(n).map(() => [...log]), match: range(n).map(() => Array(n).fill(0)), done: log.map((t) => ({ term: t, by: t })), swapped: 0, last: null });
export const copyRaft = (s) => ({ ...s, term: [...s.term], vote: [...s.vote], lead: [...s.lead], cut: [...s.cut], log: s.log.map((l) => [...l]), match: s.match.map((l) => [...l]), done: [...s.done] });
/** Would voter v accept candidate c's log? Raft: the larger last term wins, then the longer log. */
export function upToDate(rule, c, v) { if (RULES[rule].vote === 'none') return true; const a = c.at(-1) ?? 0, b = v.at(-1) ?? 0; return RULES[rule].vote === 'length' ? c.length >= v.length : a > b || (a === b && c.length >= v.length); }
/** Server i raises its term and asks the servers in `asked`. */
export function stand(rule, s, i, asked) {
  if (s.term[i] >= MAXTERM) return null; const S = copyRaft(s), t = ++S.term[i], yes = [i], no = []; S.vote[i] = i; S.lead[i] = false; S.match[i].fill(0);
  for (const j of asked) if (j !== i) {
    if (S.term[j] > t) { no.push([j, 'has a newer term']); continue; }
    if (S.term[j] < t) { S.term[j] = t; S.vote[j] = -1; S.lead[j] = false; S.match[j].fill(0); }
    if (S.vote[j] !== -1 && S.vote[j] !== i) no.push([j, 'has voted in this term']); else if (!upToDate(rule, S.log[i], S.log[j])) no.push([j, 'has a better log']); else { S.vote[j] = i; yes.push(j); }
  }
  if (yes.length > S.n / 2) { S.lead[i] = true; S.match[i][i] = S.log[i].length; }
  S.last = { kind: 'stand', i, term: t, yes, no, won: S.lead[i] }; return S;
}
/** The leader commits all that its rule allows. */
export function commit(rule, S, i) {
  let k = 0; for (let m = 1; m <= S.log[i].length; m++) if (S.match[i].filter((x) => x >= m).length > S.n / 2 && (RULES[rule].anyTerm || S.log[i][m - 1] === S.term[i])) k = m;
  let fresh = 0; for (let m = 0; m < k; m++) { const t = S.log[i][m]; if (m < S.done.length) { if (S.done[m].term !== t && !S.swapped) S.swapped = m + 1; } else { S.done.push({ term: t, by: S.term[i] }); fresh++; } } return fresh;
}
export function write(rule, s, i) { if (!s.lead[i] || s.log[i].length >= MAXLOG) return null; const S = copyRaft(s); S.log[i].push(S.term[i]); S.match[i][i] = S.log[i].length; S.last = { kind: 'write', i, at: S.log[i].length }; return S; }
/** One AppendEntries from leader i to j: the first entry that j lacks (entry k, counted from 0). Without the check the leader sends the entry that comes next by number only. */
export function send(rule, s, i, j, k) {
  if (!s.lead[i] || i === j) return null; const S = copyRaft(s), L = S.log[i], F = S.log[j];
  if (S.term[j] > S.term[i]) { S.last = { kind: 'refuse', i, j, term: S.term[j] }; S.term[i] = S.term[j]; S.vote[i] = -1; S.lead[i] = false; S.match[i].fill(0); return S; } // the leader learns that its time is over
  if (S.term[j] < S.term[i]) { S.term[j] = S.term[i]; S.vote[j] = -1; } S.lead[j] = false; S.match[j].fill(0);
  if (k === undefined) { if (RULES[rule].unchecked) k = Math.min(F.length, L.length - 1); else { k = 0; while (k < L.length && k < F.length && L[k] === F[k]) k++; } }
  let cut = 0; const had = k >= 0 && k < L.length && F[k] === L[k]; if (k >= 0 && k < L.length && F[k] !== L[k]) { cut = F.length - k; F.length = k; F.push(L[k]); }
  S.match[i][j] = Math.max(S.match[i][j], Math.min(k + 1, L.length)); const fresh = commit(rule, S, i); S.last = { kind: 'send', i, j, at: k + 1, none: k < 0 || k >= L.length, had, cut, fresh }; return S;
}
export function restart(s, i) { const S = copyRaft(s); S.lead[i] = false; S.match[i].fill(0); S.last = { kind: 'restart', i }; return S; }
/** The laws, checked on a state. Each value is 0 (holds) or says where it fails. */
export function laws(S) {
  const out = { one: 0, match: 0, complete: 0, safe: S.swapped };
  for (let i = 0; i < S.n; i++) for (let j = i + 1; j < S.n; j++) {
    if (S.lead[i] && S.lead[j] && S.term[i] === S.term[j]) out.one = S.term[i];
    const a = S.log[i], b = S.log[j]; let bad = 0; for (let k = 0; k < Math.min(a.length, b.length); k++) { if (a[k] !== b[k]) bad ||= k + 1; else if (bad && !out.match) out.match = { i, j, at: bad, same: k + 1 }; }
  }
  for (let i = 0; i < S.n; i++) if (S.lead[i]) S.done.forEach((d, k) => { if (!out.complete && S.term[i] > d.by && S.log[i][k] !== d.term) out.complete = { i, at: k + 1 }; });
  return out;
}
export const broken = (S) => { const l = laws(S); return ['one', 'match', 'complete', 'safe'].find((k) => l[k]) ?? null; };
/** What the leader of the highest term believes, against what is true. Null without a leader. newer: a higher term elsewhere, or 0; other: its first entry in whose place another command was committed, or 0;
    known: the last entry that its match list puts on a majority; claimed and real: the servers on which it counts that entry, and those that hold it now. */
export function leaderView(S) {
  const i = range(S.n).filter((k) => S.lead[k]).sort((a, b) => S.term[b] - S.term[a])[0]; if (i === undefined) return null; const L = S.log[i], top = Math.max(...S.term); let known = 0;
  for (let m = 1; m <= L.length; m++) if (S.match[i].filter((x) => x >= m).length > S.n / 2) known = m;
  return { i, newer: top > S.term[i] ? top : 0, other: S.done.findIndex((d, k) => k < L.length && L[k] !== d.term) + 1, known, claimed: S.match[i].filter((x) => x >= known).length, real: S.log.filter((l) => l[known - 1] === L[known - 1]).length };
}
/** Moves of the page as whole numbers. 0–4 stand, 5–9 write, 10–14 restart, 15–19 cut off or reconnect, 20 + 5i + j copy from i to j. */
export const reach = (S, i) => range(S.n).filter((j) => j !== i && !S.cut[i] && !S.cut[j]);
export function raftMove(rule, S, m) {
  const i = m % 5, kind = Math.floor(m / 5); if (!(m >= 0 && m < 45) || i >= S.n) return null;
  if (kind === 0) return stand(rule, S, i, reach(S, i)); if (kind === 1) return write(rule, S, i); if (kind === 2) return restart(S, i);
  if (kind === 3) { const T = copyRaft(S); T.cut[i] = !T.cut[i]; T.last = { kind: 'cut', i, off: T.cut[i] }; return T; }
  const from = kind - 4; return from < S.n && reach(S, from).includes(i) ? send(rule, S, from, i) : null;
}
/** Moves of the search: ['stand', i, asked], ['write', i], ['send', i, j], ['restart', i]. */
export const apply = (rule, S, [kind, ...a]) => (kind === 'stand' ? stand(rule, S, ...a) : kind === 'write' ? write(rule, S, ...a) : kind === 'send' ? send(rule, S, ...a) : kind === 'cut' ? raftMove(rule, S, 15 + a[0]) : restart(S, ...a));
export const play = (rule, S, moves) => moves.reduce((out, m) => { out.push(apply(rule, out.at(-1), m)); return out; }, [S]);
/** The run of Raft's Figure 8. In the first part S1 brings the entry of term 2 to three of five servers. */
export const FIG8 = {
  common: [['stand', 0, [1, 2, 3, 4]], ['write', 0], ['send', 0, 1], ['restart', 0], ['stand', 4, [2, 3]], ['write', 4], ['restart', 4], ['stand', 0, [1, 2]], ['stand', 0, [1, 2]], ['send', 0, 1], ['send', 0, 2]],
  before: [['restart', 0], ['stand', 4, [1, 2, 3]], ['stand', 4, [1, 2, 3]], ['send', 4, 1], ['send', 4, 2], ['write', 4], ['send', 4, 1], ['send', 4, 2]],
  after: [['write', 0], ['send', 0, 1], ['send', 0, 2], ['restart', 0], ['stand', 4, [1, 2, 3]], ['stand', 4, [1, 2, 3]], ['stand', 4, [1, 2, 3]]],
};
/** Shortest ways to a broken law with three servers, found by breadth-first search (the test repeats it). */
export const RAFT_FAULTS = {
  count: [['stand', 0, [1]], ['write', 0], ['stand', 1, [0, 2]], ['write', 1], ['stand', 0, [1, 2]], ['send', 0, 2], ['stand', 1, [0]], ['send', 1, 0]],
  blind: [['stand', 0, [1]], ['write', 0], ['send', 0, 2], ['stand', 1, [0]], ['write', 1], ['send', 1, 0]],
  long: [['stand', 0, [1]], ['write', 0], ['stand', 1, [0, 2]], ['write', 1], ['send', 1, 2], ['stand', 0, [1]], ['write', 0], ['send', 0, 1], ['send', 0, 1]],
  nocheck: [['stand', 0, [1]], ['write', 0], ['stand', 1, [2]], ['write', 1], ['write', 1], ['send', 1, 0], ['stand', 0, [1]]],
};
/** One random run: at every step one of the possible moves, all kinds equally likely. Returns the first broken law, or null. */
export function randomRun(rule, n, steps, r) {
  let S = raftStart(n); const pick = (a) => a[Math.floor(r() * a.length)];
  for (let k = 0; k < steps; k++) {
    const heads = range(n).filter((i) => S.lead[i]), x = r(); let T = null;
    if (x < 0.25 || !heads.length) { const i = pick(range(n)); T = stand(rule, S, i, range(n).filter((j) => j !== i && r() < 0.6)); } else if (x < 0.45) T = write(rule, S, pick(heads)); else if (x < 0.95) { const i = pick(heads); T = send(rule, S, i, pick(range(n).filter((j) => j !== i))); } else T = restart(S, pick(range(n)));
    if (T) { S = T; const b = broken(S); if (b) return { law: b, at: k + 1 }; }
  }
  return null;
}

/* ── 7.9: a chain on the clock ── */
/** Times are in message delays. Updates reach the head at 1, 2.2, 3.4, …; the head works HEAD on each before it passes it on, the others pass it on at once. Reads come every 0.8. A crash is noticed DETECT later. */
export const CLOCK = { end: 20, updates: range(10).map((k) => +(1 + 1.2 * k).toFixed(1)), reads: range(23).map((k) => +(1.7 + 0.8 * k).toFixed(1)), DETECT: 2, HEAD: 0.7 };
/** One run. o = { t servers, crash: 'none' | 'head' | 'middle' | 'tail' | 'alarm', at, resend, reads: 'tail' | 'any' | 'ask', link: (k) => delay }.
    Links are reliable and FIFO. 'alarm': the master takes the living tail for dead, and every second read still comes from a client that has not heard of the change.
    Reads at any server go to the two ends in turn, then to the servers between them. */
export function chainRun(o) {
  const n = o.t, who = { head: 0, middle: Math.floor((n - 1) / 2) || 1, tail: n - 1, alarm: n - 1 }[o.crash] ?? -1, D = CLOCK.DETECT;
  const S = { chain: range(n), alive: Array(n).fill(true), out: -1, hist: range(n).map(() => []), done: [], phase: '' }, flights = [], frames = [], reads = [], lost = [], confirmed = []; let q = [], seq = 0, sent = 0;
  const free = {}, at = (t, f) => q.push({ t, k: seq++, f }), shot = (t) => frames.push({ t, chain: [...S.chain], alive: [...S.alive], out: S.out, hist: S.hist.map((h) => [...h]), done: [...S.done], phase: S.phase });
  const next = (i) => { const p = S.chain.indexOf(i); return p < 0 ? -1 : S.chain[p + 1] ?? -1; }, tail = () => S.chain.at(-1);
  const reply = (t) => { for (const u of S.hist[tail()]) if (!S.done.includes(u)) { S.done.push(u); confirmed.push({ t, u }); } };
  const post = (t, i, j, u, again) => { const key = `${i}-${j}`, when = Math.max(t + (o.link ? o.link(sent++) : 1), (free[key] ?? 0) + 1e-6), f = { u, i, j, t0: t, t1: when, again }; free[key] = when; flights.push(f); at(when, () => { if (!S.alive[j]) { f.dead = true; return; } if (S.out === j && o.crash !== 'alarm') return; put(when, j, u); }); };
  const put = (t, i, u) => { if (S.hist[i].includes(u)) return; S.hist[i].push(u); if (i === tail()) reply(t); else if (i === S.chain[0]) at(t + CLOCK.HEAD, () => pass(t + CLOCK.HEAD, i, u)); else pass(t, i, u); };
  const resent = new Set(), pass = (t, i, u) => { const j = next(i); if (S.alive[i] && j >= 0 && !resent.has(`${i}-${j}-${u}`)) post(t, i, j, u); };
  let told = 0; // the server to which clients send updates
  CLOCK.updates.forEach((t, k) => at(t, () => { if (S.alive[told] && S.chain.includes(told)) put(t, told, k + 1); else lost.push({ t, u: k + 1 }); }));
  if (who >= 0) {
    const c = o.at; if (o.crash !== 'alarm') at(c, () => { S.alive[who] = false; S.phase = 'crash'; });
    if (o.crash === 'head') at(c + D + 1, () => { S.chain = S.chain.filter((i) => i !== who); S.out = who; S.phase = 'cut'; }), at(c + D + 2, () => { told = S.chain[0]; S.phase = 'mended'; });
    else if (o.crash === 'tail' || o.crash === 'alarm') { const wait = o.crash === 'alarm' ? 0 : D; at(c + wait + 1, () => { S.chain = S.chain.filter((i) => i !== who); S.out = who; S.phase = 'cut'; reply(c + wait + 1); }); at(c + wait + 2, () => { S.phase = 'mended'; }); }
    else { // the master tells the successor (1), which reports its last update (2); the master tells the predecessor (3), which sends what is missing (4)
      at(c + D, () => { S.phase = 'cut'; });
      at(c + D + 3, () => { const p = S.chain.indexOf(who), i = S.chain[p - 1], j = S.chain[p + 1]; S.chain = S.chain.filter((x) => x !== who); S.out = who; S.phase = 'mended'; if (o.resend) for (const u of S.hist[i]) if (!S.hist[j].includes(u)) { resent.add(`${i}-${j}-${u}`); post(c + D + 3, i, j, u, true); } });
    }
  }
  const back = who >= 0 ? o.at + (o.crash === 'alarm' ? 0 : D) + 2 : 0; // when every client has the news of a new tail
  const tailFor = (t, k) => { if (o.crash === 'alarm' && t >= o.at) return k % 2 ? n - 1 : S.chain.at(-1); if (o.crash === 'tail' && t >= o.at) return t >= back ? S.chain.at(-1) : n - 1; return S.chain.at(-1); };
  CLOCK.reads.forEach((t, k) => at(t, () => {
    if (o.reads === 'tail') { const i = tailFor(t, k); reads.push(S.alive[i] ? { t, end: t, i, got: [...S.hist[i]] } : { t, end: t, i, got: null }); return; }
    if (o.crash === 'alarm' && t >= o.at && k % 2) { reads.push({ t, end: t, i: n - 1, got: [...S.hist[n - 1]] }); return; }
    const live = S.chain, m = k % live.length, i = live[m % 2 ? live.length - 1 - (m >> 1) : m >> 1]; if (!S.alive[i]) { reads.push({ t, end: t, i, got: null }); return; }
    if (o.reads === 'any') { reads.push({ t, end: t, i, got: [...S.hist[i]] }); return; }
    const own = S.hist[i], z = tail(); if (i === z || own.every((u) => { const c = confirmed.find((x) => x.u === u); return c && c.t + S.chain.indexOf(z) - S.chain.indexOf(i) <= t; })) { reads.push({ t, end: t, i, got: [...own] }); return; } // clean: the server knows that all it holds is confirmed
    const r = { t, end: t + 2, i, got: null, asked: true }; reads.push(r); at(t + 1, () => { const y = tail(); if (S.alive[y]) r.got = [...S.hist[y]]; else r.end = t; });
  }));
  shot(0); while (q.length) { let m = 0; for (let k = 1; k < q.length; k++) if (q[k].t < q[m].t || (q[k].t === q[m].t && q[k].k < q[m].k)) m = k; const e = q.splice(m, 1)[0]; if (e.t > CLOCK.end + 12) break; e.f(); shot(e.t); }
  return { o, who, frames, flights, reads: judge(reads, confirmed), lost, confirmed };
}
const isPrefix = (a, b) => a.length <= b.length && a.every((x, k) => x === b[k]);
/** A read is stale when it lacks an update that was confirmed, or shown by another read, before it began. */
export function judge(reads, confirmed) {
  return reads.map((r) => { if (!r.got) return { ...r, bad: false }; let need = null; for (const c of confirmed) if (c.t < r.t && !r.got.includes(c.u)) need ??= { u: c.u, by: 'confirmed' }; for (const x of reads) if (x !== r && x.got && x.end < r.t) for (const u of x.got) if (!r.got.includes(u)) need ??= { u, by: 'read', at: x.t, i: x.i }; return { ...r, bad: Boolean(need), need }; });
}
export const frameAt = (run, t) => { let k = 0; while (k + 1 < run.frames.length && run.frames[k + 1].t <= t + 1e-9) k++; return run.frames[k]; };
/** The first pair of neighbours whose histories break the prefix law in this frame, with the first update that is missing; or null. */
export function prefixFault(f) { for (let p = 0; p + 1 < f.chain.length; p++) { const [i, j] = [f.chain[p], f.chain[p + 1]]; if (!isPrefix(f.hist[j], f.hist[i])) return { i, j, u: f.hist[i].find((u, k) => f.hist[j][k] !== u) }; } return null; }
/** Is a confirmed update missing at a server of the chain? */
export const lostUpdate = (f) => f.done.find((u) => f.chain.some((i) => !f.hist[i].includes(u))) ?? null;

/* ── 7.9: cost. The model of the paper: 1 ms a message, 50 ms for an update at the first server, 20 ms at each other server, 5 ms for a query ── */
export const COST = { link: 1, first: 50, next: 20, query: 5 };
/** Steps of one update as [server, from, to]; server −1 is the network. */
export function updateSteps(kind, t) {
  const { link: a, first: b, next: c } = COST, out = [[-1, 0, a], [0, a, a + b]]; let now = a + b;
  if (kind === 'chain') { for (let i = 1; i < t; i++) { out.push([-1, now, now + a], [i, now + a, now + a + c]); now += a + c; } out.push([-1, now, now + a]); return { steps: out, total: now + a }; }
  if (t > 1) { out.push([-1, now, now + a]); for (let i = 1; i < t; i++) out.push([i, now + a, now + a + c]); out.push([-1, now + a + c, now + 2 * a + c]); now += 2 * a + c; } out.push([-1, now, now + a]); return { steps: out, total: now + a };
}
/** Milliseconds of work per request at each server, when the share u of all requests are updates. */
export function loads(kind, t, u) { const { first: b, next: c, query: q } = COST; return range(t).map((i) => u * (i ? c : b) + (kind === 'any' ? ((1 - u) * q) / t : (kind === 'chain' ? i === t - 1 : i === 0) ? (1 - u) * q : 0)); }
export const limit = (kind, t, u) => 1000 / Math.max(...loads(kind, t, u));
/** Closed loop: `clients` clients, each sends its next request when it has the answer. Every server serves in order of arrival. Requests per second, counted after a start.
    Of every 100 requests sent, exactly 100u are updates, in random order. */
export function simulateLoad(kind, t, u, { clients = 25, requests = 8000, seed = 4 } = {}) {
  const r = seeded(seed), a = COST.link, busy = Array(t).fill(0), heap = []; let done = 0, from = 0, deck = [];
  const push = (e) => { let i = heap.length; heap.push(e); while (i) { const p = (i - 1) >> 1; if (heap[p].t <= e.t) break; heap[i] = heap[p]; i = p; } heap[i] = e; };
  const pop = () => { const top = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].t < heap[c].t) c++; if (heap[c].t >= e.t) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return top; };
  const work = (i, now, ms) => (busy[i] = Math.max(busy[i], now) + ms), issue = (t0) => { if (!deck.length) { deck = range(100).map((i) => i < Math.round(100 * u)); for (let i = 99; i; i--) { const j = Math.floor(r() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } } const up = deck.pop(); push({ t: t0 + a, i: up ? 0 : kind === 'chain' ? t - 1 : kind === 'any' ? Math.floor(r() * t) : 0, up, stage: 0 }); };
  for (let c = 0; c < clients; c++) issue(0);
  const skip = Math.floor(requests / 5); for (;;) {
    const e = pop(); if (e.reply) { done++; if (done === skip) from = e.t; if (done === requests) return ((requests - skip) * 1000) / (e.t - from); issue(e.t); continue; }
    if (!e.up) { push({ t: work(e.i, e.t, COST.query) + a, reply: true }); continue; }
    if (kind === 'backup') { if (e.copy) { const f = work(e.i, e.t, COST.next) + a; e.job.end = Math.max(e.job.end, f); if (!--e.job.left) push({ t: e.job.end + a, reply: true }); } else { const f = work(0, e.t, COST.first); if (t === 1) push({ t: f + a, reply: true }); else { const job = { left: t - 1, end: 0 }; for (let i = 1; i < t; i++) push({ t: f + a, i, up: true, copy: true, job }); } } continue; }
    const f = work(e.i, e.t, e.i ? COST.next : COST.first); push(e.i === t - 1 ? { t: f + a, reply: true } : { t: f + a, i: e.i + 1, up: true });
  }
}
