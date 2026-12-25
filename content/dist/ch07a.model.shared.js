// Models for DIST 7.1–7.4: replicated state machines, the two reductions of total-order broadcast, primary and backup, quorum systems.
// Pure functions without drawing. Every verdict on the page is counted or searched here, not assumed.

export const seq = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const perms = (a) => (a.length < 2 ? [a.slice()] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
/** Seeded random numbers in [0, 1). */
export function rng(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 7.1 state machines ── */
const op = (label, f) => ({ label, run: f }), ok = (s) => [s, 'ok'];
export const TRAYS = {
  mixed: { label: '+3, ×2, −1', start: { x: 1 }, ops: [op('x + 3', (s) => ok({ x: s.x + 3 })), op('x × 2', (s) => ok({ x: s.x * 2 })), op('x − 1', (s) => ok({ x: s.x - 1 }))] },
  adds: { label: 'only sums', start: { x: 1 }, ops: [op('x + 3', (s) => ok({ x: s.x + 3 })), op('x + 2', (s) => ok({ x: s.x + 2 })), op('x − 1', (s) => ok({ x: s.x - 1 }))] },
  keys: { label: 'three keys', start: { x: 0, y: 0, z: 0 }, ops: [op('x := 1', (s) => ok({ ...s, x: 1 })), op('y := 1', (s) => ok({ ...s, y: 1 })), op('z := 1', (s) => ok({ ...s, z: 1 }))] },
  read: { label: 'with a read', start: { x: 0, y: 0 }, ops: [op('x := 1', (s) => ok({ ...s, x: 1 })), op('read x', (s) => [s, String(s.x)]), op('y := 1', (s) => ok({ ...s, y: 1 }))] },
  swap: { label: 'compare and swap', start: { x: 0 }, ops: [op('0 → 1', (s) => (s.x === 0 ? [{ x: 1 }, 'yes'] : [s, 'no'])), op('0 → 2', (s) => (s.x === 0 ? [{ x: 2 }, 'yes'] : [s, 'no'])), op('read x', (s) => [s, String(s.x)])] },
};
export const show = (s) => Object.entries(s).map(([k, v]) => `${k} = ${v}`).join(', ');
/** Run the commands of a tray in one order: the states on the way, the answer to each command, and the result (answers and end) as one text. */
export function apply(tray, order) {
  const T = TRAYS[tray]; let s = T.start; const states = [s], answers = Array(T.ops.length).fill('');
  for (const i of order) { const [t, a] = T.ops[i].run(s); s = t; states.push(s); answers[i] = a; }
  return { order, states, answers, end: show(s), result: `${show(s)} | ${answers.join(',')}` };
}
/** All orders of a tray, sorted into classes with the same end and the same answers. */
export function allOrders(tray) {
  const runs = perms(seq(TRAYS[tray].ops.length)).map((o) => apply(tray, o)), results = [...new Set(runs.map((r) => r.result))];
  runs.forEach((r) => { r.cls = results.indexOf(r.result); });
  const size = results.map((x) => runs.filter((r) => r.result === x).length);
  return { runs, results, size, ends: new Set(runs.map((r) => r.end)).size, luck3: size.reduce((a, c) => a + c ** 3, 0) };
}
/** Schneider's vote counter: announce the first candidate with `maj` votes. In how many of the 2^n ballots does the winner depend on the order? */
export function ballots(n, maj) {
  let bad = 0; const P = perms(seq(n));
  for (let u = 0; u < 1 << n; u++) { const won = new Set(P.map((o) => { const c = [0, 0]; for (const i of o) if (++c[(u >> i) & 1] >= maj) return (u >> i) & 1; return -1; })); if (won.size > 1) bad++; }
  return bad;
}
/** The log of the second view: eight commands on two numbers; all nine states are different. */
export const LOG = [
  ['x := 3', (s) => [3, s[1]]], ['y := x + 1', (s) => [s[0], s[0] + 1]], ['x := x + 3', (s) => [s[0] + 3, s[1]]], ['y := 2 y', (s) => [s[0], 2 * s[1]]],
  ['x := x − 4', (s) => [s[0] - 4, s[1]]], ['y := y − x', (s) => [s[0], s[1] - s[0]]], ['x := y + 3', (s) => [s[1] + 3, s[1]]], ['y := y − 4', (s) => [s[0], s[1] - 4]],
];
/** States after 0, 1, …, upto entries; entry `skip` (1–8) is left out, 0 leaves out none. */
export function prefix(upto, skip = 0) { let s = [0, 0]; const out = [s]; for (let i = 1; i <= upto; i++) { if (i !== skip) s = LOG[i - 1][1](s); out.push(s); } return out; }
export const HISTORY = prefix(LOG.length);
export const place = (s) => HISTORY.findIndex((h) => h[0] === s[0] && h[1] === s[1]);
/** An account at three replicas: pay in 100, add a bonus of 1 to 6 by a die, take out 30; the last request may come twice. */
export function account(draw, { logged = false, twice = false, numbers = false } = {}) {
  const r = rng(draw + 40), dice = seq(3, () => 1 + Math.floor(r() * 6)), rows = [['pay in 100', 7, 100], [logged ? `add ${dice[0]} (die, thrown once)` : 'throw a die, add it', 8, null], ['take out 30', 9, -30]]; if (twice) rows.push(['take out 30, sent again', 9, -30]);
  const end = [0, 0, 0], seen = [new Set(), new Set(), new Set()], table = rows.map(([label, id, by]) => ({ label, id, cells: end.map((_, k) => { const old = seen[k].has(id) && numbers; seen[k].add(id); if (!old) end[k] += by ?? dice[logged ? 0 : k]; return { value: end[k], old }; }) }));
  return { dice, table, end: end.slice(), agree: new Set(end).size === 1 };
}

/* ── 7.2 broadcast and consensus ── */
export const NAMES = ['A', 'B', 'C'], VALUES = [7, 3, 5];
export const ORDERS = perms([0, 1, 2]);
/** Which pairs (order at A and B, order at C) does a kind of broadcast allow? `end`: C crashes after that many deliveries (3 = it does not crash). */
export function allowed(kind, i, j, end) {
  if (kind === 'none') return true;
  if (kind === 'plain') return end < 3 || i === j;
  return ORDERS[i].slice(0, end).every((x, k) => x === ORDERS[j][k]);
}
export const first = (order, n = 3) => (n > 0 ? VALUES[ORDERS[order][0]] : null);
/** Chandra and Toueg's construction as a random run. Each of three processes sends one message. Messages not yet delivered are proposed to consensus 1, 2, …;
    consensus k ends when every process that has not crashed has proposed to it, with one of the proposals. The decision reaches each process at its own time.
    batch: 'fixed' or 'arrival' order inside a batch. crash: 'none'; 'relay' or 'alone': A crashes while sending, after one of the two others has been reached; then the message is passed on, or not. */
export function broadcast(seed, { batch = 'fixed', crash = 'none', random } = {}) {
  const r = random ?? rng(seed), P = [0, 1, 2], up = [true, true, true], got = [[], [], []], done = [[], [], []], k = [1, 1, 1], prop = [null, null, null], sent = [false, false, false], waiting = [], cons = {}, log = [], to = 1 + Math.floor(r() * 2);
  const receive = (p, m, from, t0, t) => { if (got[p].includes(m)) return; got[p].push(m); log.push({ e: 'get', p, m, from, t0, t }); if (from !== p && crash !== 'alone') P.forEach((q) => q !== p && q !== m && waiting.push({ p: q, m, from: p, t0: t })); };
  let t = 0;
  for (; t < 400; t++) {
    const ev = [];
    for (const p of P) { if (!up[p]) continue; if (!sent[p]) ev.push(['send', p]); if (!prop[p] && got[p].some((m) => !done[p].includes(m))) ev.push(['propose', p]); if (prop[p] && cons[k[p]]?.value) ev.push(['learn', p]); }
    waiting.forEach((w, i) => { if (up[w.p] && !got[w.p].includes(w.m)) ev.push(['get', i]); });
    for (const n of Object.keys(cons)) { const C = cons[n]; if (!C.value && P.every((p) => !up[p] || C.by[p])) ev.push(['fix', +n]); }
    if (!ev.length) break;
    const [what, x] = ev[Math.floor(r() * ev.length)];
    if (what === 'send') { sent[x] = true; log.push({ e: 'send', p: x, m: x, t }); if (x === 0 && crash !== 'none') { waiting.push({ p: to, m: 0, from: 0, t0: t }); up[0] = false; log.push({ e: 'crash', p: 0, t }); } else { receive(x, x, x, t, t); P.forEach((q) => q !== x && waiting.push({ p: q, m: x, from: x, t0: t })); } }
    else if (what === 'get') { const [w] = waiting.splice(x, 1); receive(w.p, w.m, w.from, w.t0, t); }
    else if (what === 'propose') { prop[x] = got[x].filter((m) => !done[x].includes(m)); (cons[k[x]] ??= { by: {} }).by[x] = prop[x]; log.push({ e: 'propose', p: x, k: k[x], set: prop[x], t }); }
    else if (what === 'fix') { const C = cons[x], all = Object.values(C.by); C.value = all[Math.floor(r() * all.length)]; C.t = t; log.push({ e: 'fix', k: x, set: C.value.slice().sort(), t }); }
    else { const C = cons[k[x]].value, fresh = C.filter((m) => !done[x].includes(m)), at = (m) => (got[x].includes(m) ? got[x].indexOf(m) : 9 + m); fresh.sort(batch === 'fixed' ? (a, b) => a - b : (a, b) => at(a) - at(b)); done[x].push(...fresh); prop[x] = null; log.push({ e: 'learn', p: x, k: k[x], fresh, t }); k[x]++; }
  }
  const good = P.filter((p) => up[p]), pre = (a, b) => a.slice(0, b.length).every((m, i) => m === b[i]), order = good.every((p) => good.every((q) => pre(done[p], done[q]))), stuck = good.filter((p) => got[p].some((m) => !done[p].includes(m)));
  return { log, done, up, got, order, stuck, len: t, cons, to, sound: order && !stuck.length };
}
export const RUNS = 200;
export function tally(o) { const kind = seq(RUNS, (i) => { const x = broadcast(i + 1, o); return !x.order ? 'order' : x.stuck.length ? 'wait' : 'good'; }); return { kind, order: kind.filter((z) => z === 'order').length, wait: kind.filter((z) => z === 'wait').length }; }

/* ── 7.3 primary and backup: one run on a clock ── */
export const TIMES = seq(10, (i) => 1 + 3 * i), END = 30, GIVE_UP = 3;
/** Writes 1–10 at 1, 4, …, 28 s. P is the first primary. rule: 'once' | 'never' | 'alone' | 'three'. event: 'crash' (P dies) | 'cut' (P is cut off from the servers for `len` s) | 'backup' (B dies).
    copy = one-way time of a message between servers. B takes over after `patience` s without a sign of life from P. During a cut, odd writes come from a client on P's side. */
export function replay({ rule = 'once', event = 'crash', at = 10.5, len = 12, patience = 4, copy = 1 } = {}) {
  const three = rule === 'three', never = rule === 'never', heal = event === 'cut' ? at + len : Infinity, takeover = event !== 'backup' && (event === 'crash' || len > patience) ? at + patience : Infinity, W = [];
  TIMES.forEach((t, i) => {
    const e = 1e-9, w = { n: i + 1, t, at: null, P: null, B: null, C: null, ok: null, msgs: [] }; W.push(w); const after = t >= takeover, dead = event === 'crash' && t >= at;
    const old = !dead && (!after || (event === 'cut' && t < heal && i % 2 === 0));
    if (old) {
      w.at = 'P'; w.P = t; const cutNow = event === 'cut' && t + copy > at + e && t < heal, reach = (s) => (event === 'cut' ? !cutNow : event === 'crash' ? t + copy <= at + e : s === 'C' || t + copy <= at + e), back = heal < Infinity && takeover === Infinity;
      for (const s of three ? ['B', 'C'] : ['B']) if (reach(s)) { w[s] = t + copy; w.msgs.push([s, t, t + copy]); } else if (event === 'cut' && back) { w[s] = heal + copy; w.msgs.push([s, heal, heal + copy]); } else w.msgs.push([s, t, null]);
      const stored = Math.min(w.B ?? Infinity, w.C ?? Infinity); let ack = stored + copy; if (event === 'crash' && ack > at + e) ack = Infinity; if (event === 'cut' && stored <= at + e && ack > at + e) ack = back ? heal + 2 * copy : Infinity; if (event === 'backup' && !three && ack > at + e && stored <= at + e) ack = stored + copy; // B sent the answer before it died
      if (rule === 'once') w.ok = t; else { w.ok = ack; if (rule === 'alone' && ack > t + GIVE_UP + e && !(event === 'crash' && t + GIVE_UP > at)) w.ok = t + GIVE_UP; }
      if (w.ok === Infinity || w.ok > END) w.ok = null;
    } else if (after) { w.at = 'B'; w.B = t; if (three) { w.C = t + copy; w.msgs.push(['C', t, t + copy]); w.ok = t + 2 * copy; } else if (never) { const from = Math.max(t, heal); w.P = from + copy < Infinity ? from + copy : null; w.msgs.push(w.P === null ? ['P', t, null] : ['P', from, w.P]); w.ok = from + 2 * copy; } else w.ok = t; if (w.ok > END) w.ok = null; }
  });
  for (const w of W) for (const s of ['P', 'B', 'C']) if (w[s] > END) w[s] = null;
  const last = takeover <= END ? 'B' : event === 'crash' ? null : 'P', confirmed = W.filter((w) => w.ok !== null), lost = last ? confirmed.filter((w) => w[last] === null) : [], oks = [0, ...confirmed.map((w) => w.ok).sort((a, b) => a - b), END]; let gap = [0, 0]; for (let i = 1; i < oks.length; i++) if (oks[i] - oks[i - 1] > gap[1] - gap[0]) gap = [oks[i - 1], oks[i]];
  return { W, takeover, heal, last, confirmed, lost, gap, three, end: event === 'crash' ? at : null };
}

/* ── 7.3 primary and backup: every schedule ── */
export const RULES = [
  { key: 'once-sure', name: 'answer at once', sub: 'a crash is always known', once: true, sure: true },
  { key: 'once-guess', name: 'answer at once', sub: 'a time-out may be wrong', once: true },
  { key: 'copy-sure', name: 'answer after the copy', sub: 'a crash is always known', sure: true },
  { key: 'copy-wait', name: 'never alone', sub: 'both must hold each write', never: true },
  { key: 'copy-alone', name: 'after the copy, or alone', sub: 'a time-out may be wrong', alone: true },
  { key: 'three', name: 'two of three servers', sub: 'reads: the primary’s own copy', three: true },
  { key: 'three-read', name: 'two of three servers', sub: 'reads also ask a second one', three: true, ask: true },
];
const S3 = ['P', 'B', 'C'];
/** All reachable states of a rule: two writes, at most one crash, at most one wrong suspicion. Messages stay in the network, so they may come late, twice or never.
    A server's log carries the view (number of the primary's term) in which it was written; a new primary of the three-server rule takes the best log of two. */
export function search(rule) {
  const n = rule.three ? 3 : 2, init = { log: Array(n).fill(''), lv: Array(n).fill(1), view: Array(n).fill(1), prim: seq(n, (i) => i === 0), up: Array(n).fill(true), net: [], ok: '', nw: 0, wrong: false };
  const key = (s) => `${s.log}|${s.lv}|${s.view}|${s.prim.map(Number)}|${s.up.map(Number)}|${s.net}|${s.ok}|${s.nw}|${+s.wrong}`, copy = (s) => ({ log: s.log.slice(), lv: s.lv.slice(), view: s.view.slice(), prim: s.prim.slice(), up: s.up.slice(), net: s.net, ok: s.ok, nw: s.nw, wrong: s.wrong });
  const send = (s, m) => (s.net.includes(m) ? s.net : [...s.net, m].sort()), add = (a, b) => [...new Set(a + b)].sort().join('');
  const lacks = (s, i) => [...s.ok].some((c) => !s.log[i].includes(c));
  function* moves(s) {
    const w = 'ab'[s.nw];
    for (let i = 0; i < n; i++) {
      if (!s.up[i]) continue;
      if (s.prim[i] && w) { const q = copy(s); q.log[i] += w; q.nw++; let told = ''; if (rule.once || (rule.alone && i === 1)) { q.ok = add(q.ok, w); told = ', confirmed'; } for (let j = 0; j < n; j++) if (j !== i) q.net = send(q, `U${s.view[i]}${i}${j}${q.log[i]}`); yield [`a client writes ${w} at ${S3[i]}${told}`, q]; }
      if (s.prim[i] && !rule.three && !rule.once) { const other = 1 - i, open = [...s.log[i]].filter((c) => !s.ok.includes(c)); if (open.length && ((rule.sure && !s.up[other]) || (rule.alone && i === 0))) { const q = copy(s); q.ok = add(q.ok, s.log[i]); yield [rule.sure ? `${S3[i]} knows that ${S3[other]} is dead, confirms ${open.join(' and ')}` : `${S3[i]} gives up waiting for ${S3[other]}, confirms ${open.join(' and ')}`, q]; } }
    }
    for (const m of s.net) {
      const v = +m[1], a = +m[2], b = +m[3], L = m.slice(4); if (!s.up[b]) continue;
      if (m[0] === 'U') { if (v < s.view[b] || (v === s.view[b] && s.prim[b])) continue; const q = copy(s); q.view[b] = v; q.prim[b] = false; if (v > q.lv[b] || L.length > q.log[b].length) { q.log[b] = L; q.lv[b] = v; } if (!rule.once) q.net = send(q, `K${v}${b}${a}${L}`); if (key(q) !== key(s)) yield [`${S3[b]} stores ${L.split('').join(' and ')}`, q]; }
      else if (s.prim[b] && s.view[b] === v) { const q = copy(s), open = [...L].filter((c) => !s.ok.includes(c)); if (!open.length) continue; q.ok = add(q.ok, L); yield [`${S3[b]} hears that ${S3[a]} has ${L.split('').join(' and ')}, confirms ${open.join(' and ')}`, q]; }
    }
    if (s.up.every(Boolean)) for (let i = 0; i < n; i++) { const q = copy(s); q.up[i] = false; q.prim[i] = false; yield [`${S3[i]} crashes`, q]; }
    const newest = Math.max(...s.view), living = s.prim.some((p, i) => p && s.up[i] && s.view[i] === newest);
    for (let i = 0; i < n; i++) {
      if (!s.up[i] || (s.prim[i] && s.view[i] === newest)) continue; const by = living; if (by && (rule.sure || s.wrong)) continue;
      const helpers = rule.three ? seq(n).filter((j) => j !== i && s.up[j]) : [-1];
      for (const j of helpers) { const q = copy(s), v = newest + 1; if (by) q.wrong = true; q.view[i] = v; q.prim[i] = true; if (j >= 0) { q.view[j] = v; q.prim[j] = false; if (s.lv[j] > s.lv[i] || (s.lv[j] === s.lv[i] && s.log[j].length > s.log[i].length)) q.log[i] = s.log[j]; } q.lv[i] = v; if (q.log[i]) for (let z = 0; z < n; z++) if (z !== i) q.net = send(q, `U${v}${i}${z}${q.log[i]}`); yield [`${S3[i]} takes over${by ? ' by mistake' : ''}${j >= 0 ? ` (vote: ${S3[j]})` : ''}`, q]; }
    }
  }
  const at = new Map([[key(init), 0]]), nodes = [{ s: init, from: -1, say: '' }], out = [];
  for (let i = 0; i < nodes.length; i++) { out[i] = []; for (const [say, q] of moves(nodes[i].s)) { const k = key(q); let j = at.get(k); if (j === undefined) { j = nodes.length; at.set(k, j); nodes.push({ s: q, from: i, say }); } out[i].push(j); } }
  // Lost: the newest primary lacks a confirmed write; or, if that primary is dead, no living server has all of them.
  const lost = (s) => { const v = Math.max(...s.view), i = seq(n).find((j) => s.up[j] && s.prim[j] && s.view[j] === v); return i !== undefined ? lacks(s, i) : seq(n).every((j) => !s.up[j] || lacks(s, j)); };
  const stale = (s) => seq(n).find((i) => s.up[i] && s.prim[i] && lacks(s, i) && (!rule.ask || seq(n).some((j) => j !== i && s.up[j] && s.view[j] <= s.view[i])));
  const back = nodes.map(() => []); out.forEach((a, i) => a.forEach((j) => back[j].push(i))); const grows = nodes.map((x, i) => out[i].some((j) => nodes[j].s.ok.length > x.s.ok.length)), Q = seq(nodes.length).filter((i) => grows[i]); for (let i = 0; i < Q.length; i++) for (const j of back[Q[i]]) if (!grows[j]) { grows[j] = true; Q.push(j); }
  const path = (i) => { const p = []; for (; i >= 0; i = nodes[i].from) p.unshift({ say: nodes[i].say, ...nodes[i].s }); return p; }, find = (f) => { const i = nodes.findIndex((x, i) => f(x.s, i)); return i < 0 ? null : path(i); };
  const read = find((s) => stale(s) !== undefined); if (read) { const e = read.at(-1), i = stale(e); read.push({ ...e, say: `a client reads at ${S3[i]}: ${[...e.ok].filter((c) => !e.log[i].includes(c)).join(' and ')} is missing` }); }
  const stop = find((s, i) => s.up.includes(false) && s.nw < 2 && !grows[i]);
  return { states: nodes.length, n, lost: find(lost), stale: read, stop };
}
/** Lower bounds of Budhiraja, Marzullo, Schneider and Toueg (Table 1) for f failures: servers. */
export const bounds = (f) => ({ crash: f + 1, link: f + 2, send: f + 1, receive: Math.floor((3 * f) / 2) + 1, general: 2 * f + 1 });

/* ── 7.4 quorum systems (sets are bit masks) ── */
export const bits = (u) => { let c = 0; for (; u; u &= u - 1) c++; return c; };
export const members = (u) => seq(31).filter((i) => (u >> i) & 1);
export const subsets = (n, k) => { const out = [], go = (i, left, u) => { if (!left) return void out.push(u); for (let j = i; j <= n - left; j++) go(j + 1, left - 1, u | (1 << j)); }; go(0, k, 0); return out; };
const row = (h, i) => seq(h).reduce((u, j) => u | (1 << (i * h + j)), 0), col = (h, j) => seq(h).reduce((u, i) => u | (1 << (i * h + j)), 0), line = (n, D) => seq(n, (i) => D.reduce((u, d) => u | (1 << ((i + d) % n)), 0));
export const rows = (h) => seq(h, (i) => row(h, i)), columns = (h) => seq(h, (j) => col(h, j)), grid = (h) => seq(h * h, (q) => row(h, Math.floor(q / h)) | col(h, q % h));
export const fano = () => line(7, [0, 1, 3]), plane3 = () => line(13, [0, 1, 3, 9]);
/** Smallest sets with at least `need` votes. */
export function voting(votes, need) { const out = []; for (let u = 1; u < 1 << votes.length; u++) { const m = members(u), s = m.reduce((a, i) => a + votes[i], 0); if (s >= need && m.every((i) => s - votes[i] < need)) out.push(u); } return out.sort((a, b) => bits(a) - bits(b) || members(a).join().localeCompare(members(b).join())); }
/** First pair (one from A, one from B) without a common server, or null; and how many such pairs there are. */
export function misses(A, B = A) { let n = 0, pair = null; A.forEach((a, i) => B.forEach((b, j) => { if (!(a & b)) { n++; pair ??= [i, j]; } })); return { n, pair, all: A.length * B.length }; }
export const major = (n) => Math.floor(n / 2) + 1;
/** The systems of the second view: servers n, quorums Q, a strategy (chance of each quorum) and server weights that prove the load best. */
const fair = (key, name, n, Q) => ({ key, name, n, Q, use: Q.map(() => 1 / Q.length), proof: Array(n).fill(1 / n) });
export const SYSTEMS = [
  { key: 'one', name: 'one server', n: 1, Q: [1], use: [1], proof: [1] }, fair('m3', '2 of 3', 3, subsets(3, 2)), fair('m4', '3 of 4', 4, subsets(4, 3)),
  { key: 'v4', name: 'votes 2, 1, 1, 1', n: 4, Q: voting([2, 1, 1, 1], 3), use: [0.2, 0.2, 0.2, 0.4], proof: [0.4, 0.2, 0.2, 0.2], votes: [2, 1, 1, 1] },
  fair('m5', '3 of 5', 5, subsets(5, 3)), fair('f7', '7 triples', 7, fano()), fair('m9', '5 of 9', 9, subsets(9, 5)), fair('g3', '3 × 3 grid', 9, grid(3)), fair('g4', '4 × 4 grid', 16, grid(4)), fair('p13', '13 fours', 13, plane3()),
];
/** Load of a strategy (share of the accesses at the busiest server) and the lower bound that the weights prove: no strategy does better. */
export function load(S) { const at = seq(S.n, (i) => S.Q.reduce((a, q, k) => a + (((q >> i) & 1) ? S.use[k] : 0), 0)); return { at, load: Math.max(...at), least: Math.min(...S.Q.map((q) => members(q).reduce((a, i) => a + S.proof[i], 0))) }; }
/** kill[k] = number of sets of k crashed servers after which no quorum is whole. */
export function killers(S) { const c = Array(S.n + 1).fill(0), all = 2 ** S.n - 1; for (let u = 0; u <= all; u++) { let alive = false; for (const q of S.Q) if ((q & u) === q) { alive = true; break; } if (!alive) c[bits(all & ~u)]++; } return c; }
export const failure = (kill, p) => kill.reduce((a, c, k) => a + c * p ** k * (1 - p) ** (kill.length - 1 - k), 0);
export const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
export const survives = (kill) => kill.findIndex((c) => c > 0) - 1;
export const majorityFailure = (n, p) => { let s = 0; for (let k = n - major(n) + 1; k <= n; k++) s += choose(n, k) * p ** k * (1 - p) ** (n - k); return s; };
/** Exact by inclusion and exclusion: no whole row, or no whole column, in an h × h grid. */
export function gridFailure(h, p) { const q = 1 - p, none = (1 - q ** h) ** h; let both = 0; for (let i = 0; i <= h; i++) for (let j = 0; j <= h; j++) both += (-1) ** (i + j) * choose(h, i) * choose(h, j) * q ** (i * h + j * h - i * j); return 2 * none - both; }
/** Weighted voting (Gifford): three servers with votes and times, a read needs r votes and a write w. */
export const GIFFORD = [
  { votes: [1, 0, 0], r: 1, w: 1, ms: [75, 65, 65], his: { read: 65, write: 75, rp: 1.0e-2, wp: 1.0e-2 } },
  { votes: [2, 1, 1], r: 2, w: 3, ms: [75, 100, 750], his: { read: 75, write: 100, rp: 2.0e-4, wp: 1.0e-2 } },
  { votes: [1, 1, 1], r: 1, w: 3, ms: [75, 750, 750], his: { read: 75, write: 750, rp: 1.0e-6, wp: 3.0e-2 } },
];
export function weighted({ votes, r, w, ms }, p = 0.01) {
  const N = votes.reduce((a, b) => a + b, 0), quick = (Q) => Q.map((u) => [Math.max(...members(u).map((i) => ms[i])), u]).sort((a, b) => a[0] - b[0] || bits(a[1]) - bits(b[1]))[0] ?? null;
  const blocked = (need) => { let s = 0; for (let u = 0; u < 8; u++) { const m = members(u); if (m.reduce((a, i) => a + votes[i], 0) < need) s += (1 - p) ** m.length * p ** (3 - m.length); } return s; };
  const R = voting(votes, r), W = voting(votes, w); return { N, R, W, read: quick(R), write: quick(W), rp: blocked(r), wp: blocked(w), rw: misses(R, W), ww: misses(W, W) };
}
