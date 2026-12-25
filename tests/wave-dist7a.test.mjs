import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/dist/ch07a.model.shared.js'; import { STORIES } from '../content/dist/ch07.data.shared.js'; import * as V from '../content/dist/ch07.viz.js'; import chapter from '../content/dist/ch07.js'; import syllabus from '../content/dist/syllabus.js';
const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} vs ${b}`), text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));

test('plan: title, numbers, kinds, names and deps are the frozen ones; no straight quotes', () => {
  const plan = JSON.parse(JSON.stringify(syllabus)).chapters.find((c) => c.n === 7); assert.equal(chapter.title, plan.title);
  for (const i of chapter.items) { const p = plan.items.find((q) => q.num === i.num); assert.equal(i.kind, p.kind); assert.equal(i.name, p.name); p.deps.forEach((d) => assert.ok(i.deps.includes(d), `${i.num} ${d}`)); for (const k of ['statement', 'idea', 'caption', 'scope']) assert.ok(!/["]|[a-z]'[a-z]/.test(i[k]), `${i.num} ${k}: straight quote`); }
});
test('7.1 orders, votes, holes, accounts', () => {
  const S = M.allOrders('mixed'); assert.deepEqual(S.runs.map((r) => r.end), ['x = 7', 'x = 6', 'x = 4', 'x = 4', 'x = 6', 'x = 3']); assert.equal(S.results.length, 4); assert.equal(S.luck3, 18);
  let luck = 0; for (const a of S.runs) for (const b of S.runs) for (const c of S.runs) luck += a.result === b.result && b.result === c.result; assert.equal(luck, 18); says('7.1', '18 of 216');
  assert.equal(M.allOrders('adds').results.length, 1); assert.equal(M.allOrders('keys').results.length, 1); const R = M.allOrders('read'); assert.equal(R.ends, 1); assert.equal(R.results.length, 2);
  assert.deepEqual([[4, 2], [4, 3], [5, 2], [5, 3]].map((a) => M.ballots(...a)), [6, 0, 20, 0]); says('7.1', '6 of 16');
  assert.equal(new Set(M.HISTORY.map(String)).size, 9); M.HISTORY.forEach((h, i) => assert.equal(M.place(h), i)); assert.equal(M.place(M.prefix(5, 3).at(-1)), -1); // the caption: entry 3 missing, C at 5
  for (let k = 1; k <= 8; k++) for (let n = k + 1; n <= 8; n++) if (!(k === 1 && n === 1)) assert.equal(M.place(M.prefix(n, k).at(-1)), -1, `hole ${k}, ${n} entries`);
  for (let d = 1; d <= 20; d++) { const once = M.account(d, { logged: true }), dup = M.account(d, { logged: true, twice: true }), cured = M.account(d, { logged: true, twice: true, numbers: true }); assert.ok(once.agree && dup.agree); assert.equal(dup.end[0], once.end[0] - 30); assert.deepEqual(cured.end, once.end); M.account(d).end.forEach((x) => assert.ok(x >= 71 && x <= 76)); }
});

/** Independent search: two messages, a from A and b from B; every interleaving of the construction; consensus picks any proposal. A may crash while sending, having reached one process or none. */
function explore({ batch, relay, crash }) {
  const start = { got: ['', '', ''], net: [], del: ['', '', ''], k: [0, 0, 0], prop: [null, null, null], dec: [], all: [{}, {}, {}, {}], sent: [0, 0], up: [1, 1, 1] }, seen = new Set(), stack = [start]; let states = 0, order = 0, wait = 0;
  while (stack.length) {
    const s = stack.pop(), key = JSON.stringify(s); if (seen.has(key)) continue; seen.add(key); states++;
    const out = [], fork = (f) => { const q = JSON.parse(key); f(q); q.net.sort(); out.push(q); }, take = (q, p, m, from) => { if (q.got[p].includes(m)) return; q.got[p] += m; if (from !== p && relay) for (const z of [0, 1, 2]) if (z !== p && !q.got[z].includes(m) && !q.net.includes(`${z}${m}`)) q.net.push(`${z}${m}`); };
    [0, 1].forEach((p) => { if (s.sent[p] || !s.up[p]) return; const m = 'ab'[p]; fork((q) => { q.sent[p] = 1; take(q, p, m, p); for (const z of [0, 1, 2]) if (z !== p) q.net.push(`${z}${m}`); }); if (crash && p === 0) for (const z of [null, 1, 2]) fork((q) => { q.sent[0] = 1; q.up[0] = 0; if (z) q.net.push(`${z}a`); }); });
    s.net.forEach((w, i) => fork((q) => { q.net.splice(i, 1); if (q.up[+w[0]]) take(q, +w[0], w[1], -1); }));
    [0, 1, 2].forEach((p) => { if (!s.up[p]) return; const open = [...s.got[p]].filter((m) => !s.del[p].includes(m)).join(''); if (s.prop[p] === null && open) fork((q) => { q.prop[p] = open; q.all[q.k[p]][p] = open; }); const d = s.dec[s.k[p]]; if (s.prop[p] !== null && d) fork((q) => { const fresh = [...d].filter((m) => !q.del[p].includes(m)), at = (m) => (q.got[p].includes(m) ? q.got[p].indexOf(m) : 9); fresh.sort((x, y) => (batch === 'fixed' ? x.localeCompare(y) : at(x) - at(y) || x.localeCompare(y))); q.del[p] += fresh.join(''); q.prop[p] = null; q.k[p]++; }); });
    const k = s.dec.length; if (k < 4 && [0, 1, 2].every((p) => !s.up[p] || s.all[k][p])) for (const d of new Set(Object.values(s.all[k]))) if (d) fork((q) => { q.dec[k] = d; });
    const live = [0, 1, 2].filter((p) => s.up[p]); if (live.some((p) => live.some((q) => !s.del[p].startsWith(s.del[q]) && !s.del[q].startsWith(s.del[p])))) order++; if (!out.length && live.some((p) => [...s.got[p]].some((m) => !s.del[p].includes(m)))) wait++; if (!out.length && relay && batch === 'fixed') { const u = new Set(live.map((p) => s.del[p])); assert.equal(u.size, 1); }
    stack.push(...out);
  }
  return { states, order, wait };
}
test('7.2 the construction: every schedule with two messages, and random runs with three', () => {
  for (const crash of [false, true]) { const g = explore({ batch: 'fixed', relay: true, crash }); assert.equal(g.order + g.wait, 0); assert.ok(g.states > 1000); console.log('schedules, crash', crash, g.states, 'states'); assert.ok(explore({ batch: 'arrival', relay: true, crash }).order > 0); }
  const h = explore({ batch: 'fixed', relay: false, crash: true }); assert.equal(h.order, 0); assert.ok(h.wait > 0);
  for (let s = 1; s <= 20000; s++) for (const crash of ['none', 'relay']) { const R = M.broadcast(s, { crash }); assert.ok(R.sound && R.len < 400); const all = [0, 1, 2].filter((p) => R.up[p]).map((p) => R.done[p].join()); assert.equal(new Set(all).size, 1); assert.ok(all[0].includes('1') && all[0].includes('2')); }
  const t = (batch, crash) => M.tally({ batch, crash }); assert.equal(t('fixed', 'none').order + t('fixed', 'relay').order + t('fixed', 'none').wait + t('fixed', 'relay').wait, 0); assert.ok(t('arrival', 'none').order > 0 && t('arrival', 'none').wait === 0); assert.ok(t('fixed', 'alone').wait > 0 && t('fixed', 'alone').order === 0);
  let same = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { same += M.first(i) === M.first(j); for (let e = 1; e <= 3; e++) if (M.allowed('total', i, j, e)) assert.equal(M.first(i), M.first(j)); } assert.equal(same, 12); says('7.2', '12 of 36');
});
test('7.3 every schedule: the shipped stories are what the search finds; rules 3 and 7 pass', () => {
  M.RULES.forEach((r, i) => { const y = M.search(r), s = STORIES[i]; assert.equal(s.key, r.key); assert.equal(y.states, s.states); for (const q of ['lost', 'stale', 'stop']) { assert.equal(y[q]?.length ?? 0, s[q] ? s[q].length + 1 : 0, r.key + q); s[q]?.forEach((z, j) => assert.equal(z.say, y[q][j + 1].say)); } });
  assert.deepEqual(STORIES.flatMap((s, i) => (!s.lost && !s.stale && !s.stop ? [i + 1] : [])), [3, 7]); assert.ok(STORIES[6].stale === null || STORIES[6].stale === undefined); assert.equal(STORIES[6].states, 11036); says('7.3', '11,036');
  assert.ok(!STORIES[5].lost && STORIES[5].stale && !STORIES[5].stop); assert.ok(!STORIES[3].lost && STORIES[3].stop && STORIES[4].lost && !STORIES[4].stop);
  for (const f of [1, 2, 3, 4]) { const b = M.bounds(f); assert.deepEqual([b.crash, b.link, b.send, b.general], [f + 1, f + 2, f + 1, 2 * f + 1]); } assert.equal(M.bounds(2).receive, 4);
});
test('7.3 the clock: what is lost and what is not, at all settings', () => {
  let n = 0; for (const rule of ['once', 'alone', 'never', 'three']) for (const event of ['cut', 'crash', 'backup']) for (let at = 0.5; at <= 26; at += 0.5) for (const len of [1, 4, 12, 20]) for (const patience of [1, 4, 10]) for (const copy of [0.2, 1, 1.4]) {
    const R = M.replay({ rule, event, at, len, patience, copy }); n++; if (rule === 'never' || rule === 'three') assert.equal(R.lost.length, 0, `${rule} ${event} ${at} ${len} ${patience} ${copy}`); if (event === 'backup' && rule !== 'never') assert.equal(R.confirmed.length >= 9, true);
    if (event === 'cut' && len <= patience) { assert.equal(R.last, 'P'); assert.equal(R.lost.length, 0); if (at + len < 24) R.W.forEach((w) => assert.ok(w.ok !== null || w.n === 10)); } for (const w of R.W) { if (w.ok !== null) assert.ok(w.ok >= w.t - 1e-9 && w.ok <= 30); if (rule === 'three' && w.ok !== null) assert.ok([w.P, w.B, w.C].filter((x) => x !== null && x <= w.ok + 1e-9).length >= 2); if (rule === 'never' && w.ok !== null) assert.ok(w.P !== null && w.B !== null); }
  }
  console.log('clock settings', n); const d = M.replay({ rule: 'once', event: 'cut' }); assert.deepEqual(d.lost.map((w) => w.n), [4, 5, 7]); assert.equal(M.replay({ rule: 'once', event: 'cut', len: 3 }).lost.length, 0);
});
test('7.4 systems: overlap, load, failure', () => {
  for (let n = 2; n <= 7; n++) for (let k = 1; k <= n; k++) assert.equal(M.misses(M.subsets(n, k)).n === 0, 2 * k > n); assert.equal(M.misses(M.subsets(4, 2)).n, 6); says('7.4', 'six of the 36 pairs');
  const want = { one: 1, m3: 2 / 3, m4: 0.75, v4: 0.6, m5: 0.6, f7: 3 / 7, m9: 5 / 9, g3: 5 / 9, g4: 7 / 16, p13: 4 / 13 }, f1 = { m3: 0.028, m4: 0.0523, v4: 0.028, m5: 0.0086, m9: 0.0009, g3: 0.0333, g4: 0.0249, f7: 0.0068 }, any = { m5: 2, m9: 4, g3: 2, g4: 3, f7: 2, m3: 1, m4: 1, one: 0 };
  for (const S of M.SYSTEMS) { assert.equal(M.misses(S.Q).n, 0, S.name); near(S.use.reduce((a, b) => a + b), 1, 1e-12); near(S.proof.reduce((a, b) => a + b), 1, 1e-12); const L = M.load(S), K = M.killers(S), c = Math.min(...S.Q.map(M.bits)); near(L.load, L.least, 1e-12, S.name); near(L.load, want[S.key], 1e-12); assert.ok(L.load >= Math.max(1 / c, c / S.n) - 1e-12 && L.load >= 1 / Math.sqrt(S.n) - 1e-12); if (f1[S.key]) near(M.failure(K, 0.1), f1[S.key], 6e-5); if (S.key in any) assert.equal(M.survives(K), any[S.key]); }
  const by = Object.fromEntries(M.SYSTEMS.map((s) => [s.key, M.killers(s)])); for (const p of [0.01, 0.1, 0.4, 0.7]) { near(M.failure(by.g3, p), M.gridFailure(3, p), 1e-9); near(M.failure(by.g4, p), M.gridFailure(4, p), 1e-9); near(M.failure(by.m9, p), M.majorityFailure(9, p), 1e-12); near(M.failure(by.v4, p), M.failure(by.m3, p), 1e-12); }
  [[3, 0.0333], [4, 0.0249], [6, 0.0197], [8, 0.021], [12, 0.0356], [16, 0.0713], [24, 0.2446]].forEach(([h, y]) => near(M.gridFailure(h, 0.1), y, 6e-5)); for (const p of [0.55, 0.7]) for (const n of [3, 5, 9, 33]) assert.ok(M.majorityFailure(n, p) > p);
});
test('7.4 Gifford’s table', () => {
  for (const [i, g] of M.GIFFORD.entries()) { const G = M.weighted(g); assert.equal(G.write[0], g.his.write); assert.equal(G.read[0], i ? g.his.read : 75); near(G.rp / g.his.rp, 1, 0.011); near(G.wp / g.his.wp, 1, 0.011); assert.equal(G.rw.n, 0); }
  assert.ok(M.weighted({ ...M.GIFFORD[1], w: 2 }).rw.n > 0); for (const a of [1, 2, 3]) for (const b of [0, 1, 2, 3]) for (const c of [0, 1, 2, 3]) for (let r = 1; r <= 9; r++) for (let w = 1; w <= 9; w++) { const G = M.weighted({ votes: [a, b, c], r, w, ms: [1, 2, 3] }); if (r + w > G.N) assert.equal(G.rw.n, 0); if (2 * w > G.N) assert.equal(G.ww.n, 0); }
});

/** A page without a browser: runs a view, checks that marks are finite and inside, and the text. */
function fake(width = 300) {
  const controls = {}, stages = [], shared = {}; let draw, out, rows = [];
  const ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (s) => ({ width: String(s).length * 7 }) : (...a) => a.forEach((z) => typeof z === 'number' && assert.ok(Number.isFinite(z), `ctx.${String(k)}`))), set: () => true });
  const stage = (o) => { const s = { title: o.title, el: { style: {} }, ctx, width, height: o.height ?? 400, X: (x) => x, Y: (y) => y, x: o.x, y: o.y, setView(x, y) { s.x = x; s.y = y; }, setTicks() {} }; const fin = (k, a) => a.forEach((z) => typeof z === 'number' && assert.ok(Number.isFinite(z), `${o.title} ${k}`));
    const me = new Proxy(s, { get: (q, k) => (k in q ? q[k] : (...a) => { if (k === 'path') a[0].forEach((p) => p && fin(k, p)); else fin(k, a); if (k === 'text') assert.ok(!/undefined|NaN|null/.test(a[0]), a[0]); if (k === 'dot' && s.el.style.display !== 'none') assert.ok(a[0] >= Math.min(...s.x) - 1e-9 && a[0] <= Math.max(...s.x) + 1e-9 && a[1] >= Math.min(...s.y) - 1e-9 && a[1] <= Math.max(...s.y) + 1e-9, `dot off ${o.title}: ${a[0]}, ${a[1]}`); return me; }) }); stages.push(s); return me; };
  const add = (label, c) => (controls[label] = { el: {}, ...c });
  const v = { stage, color: () => '#000', invalidate() {}, shareState: (k, a) => { shared[k] = a; }, legend: (r) => { rows = r; }, render: (f) => { draw = f; }, readout: (f) => { out = f; }, slider: (l, lo, hi, value, o = {}) => { const c = add(l, { value, lo, hi, o, set(x) { c.value = x; } }); return c; }, toggle: (l, value) => add(l, { value, opts: [false, true] }), select: (l, opts, value, o = {}) => add(l, { value, opts: opts.map((q) => q.value ?? q), o }), button: (l, fn) => add(l, { fn }) };
  return { v, controls, shared, put(l, x) { assert.ok(controls[l], l); controls[l].value = x; if (controls[l].opts) controls[l].o?.onChange?.(x); }, press(l) { controls[l].fn(); }, draw() { draw(0); const s = out(); assert.ok(s.length > 20 && s.length < 330, `${s.length}: ${s}`); assert.ok(!/undefined|NaN|null|Infinity/.test(s), s); assert.ok(rows.every((r) => r[1] && !/undefined|NaN/.test(r[1]))); return s; }, rows: () => rows };
}
test('views: every option at ends and middle', () => {
  let longest = '', slow = 0; for (const [viz, l0] of [[V.machineViz, 'show'], [V.reductionViz, 'build'], [V.backupViz, 'show'], [V.quorumViz, 'show']]) for (const wd of [270, 520]) { const f = fake(wd); viz(f.v); f.draw(); let s0 = 7; const rnd = (n) => (s0 = (s0 * 48271) % 2147483647) % n;
    for (const m of f.controls[l0].opts) { f.put(l0, m); f.draw(); for (let k = 0; k < 400; k++) { for (const [l, c] of Object.entries(f.controls)) { if (l === l0 || c.el.hidden) continue; if (c.fn) { if (!rnd(3)) f.press(l); continue; } const a = c.opts ?? [c.lo, c.hi, c.lo + c.o.step * rnd(Math.round((c.hi - c.lo) / c.o.step) + 1)]; f.put(l, a[rnd(a.length)]); } const t = performance.now(), s = f.draw(); slow = Math.max(slow, performance.now() - t); if (s.length > longest.length) longest = s; } } }
  console.log('longest readout', longest.length, longest, 'slowest draw', slow.toFixed(0), 'ms');
});
test('views: the captions, done in order without resetting', () => {
  let f = fake(); V.machineViz(f.v); assert.match(f.draw(), /three different results.*\n.*only 18/s); f.put('commands', 'adds'); assert.match(f.draw(), /same result.*all 216/s); f.put('commands', 'read'); assert.match(f.draw(), /the end is equal, the answer is not/); f.put('the replicas follow', 'one'); assert.match(f.draw(), /A, B and C agree/); f.put('show', 'late'); assert.match(f.draw(), /Behind, not wrong/); f.put('entry that never reached C (0 = none)', 3); assert.match(f.draw(), /C is wrong, not late/);
  f.put('show', 'inside'); assert.match(f.draw(), /after one and the same log/); f.put('the die is thrown', 'log'); assert.match(f.draw(), /All three hold/); f.put('the last request is sent twice', true); assert.match(f.draw(), /agree on a mistake/); f.put('replicas remember request numbers', true); assert.match(f.draw(), /known and skipped/);
  f = fake(); V.reductionViz(f.v); assert.match(f.draw(), /All decide 7/); f.put('order at A and B', 5); assert.match(f.draw(), /All decide 5/); f.put('the broadcast promises', 'none'); assert.match(f.draw(), /no consensus.*12 of 36/s); f.put('the broadcast promises', 'plain'); f.put('C crashes after … deliveries (3: never)', 1); assert.match(f.draw(), /C decided 3\*\*, may have told a client/);
  f.put('build', 'batch'); assert.match(f.draw(), /One order.*None of these 200/s); f.put('inside a batch, deliver', 'arrival'); f.draw(); f.press('next run that fails'); assert.match(f.draw(), /Two orders/); f.put('inside a batch, deliver', 'fixed'); f.put('while sending', 'alone'); f.draw(); f.press('next run that fails'); assert.match(f.draw(), /waits for ever/); f.put('while sending', 'relay'); assert.match(f.draw(), /None of these 200 runs fails/);
  f = fake(); V.backupViz(f.v); assert.match(f.draw(), /lacks 3 of them: nos. 4, 5 and 7/); f.put('the cut lasts (s)', 3); assert.match(f.draw(), /none of them.*P stays primary/s); f.put('the cut lasts (s)', 12); f.put('a write is confirmed', 'never'); assert.match(f.draw(), /none of them.*Longest time without a confirmation/s); f.put('a write is confirmed', 'three'); for (const e of ['cut', 'crash', 'backup']) { f.put('what goes wrong', e); assert.match(f.draw(), /none of them/); }
  f.put('show', 'all'); for (let i = 0; i < 7; i++) { f.put('rule', i); let ok = 0; for (const q of ['lost', 'stale', 'stop']) { f.put('look for a schedule in which', q); ok += /no such schedule/.test(f.draw()); } assert.equal(ok === 3, i === 2 || i === 6); }
  f = fake(); V.quorumViz(f.v); assert.match(f.draw(), /share no server.*6 of 36/s); f.put('quorum size k', 3); assert.match(f.draw(), /All 16 pairs meet/); for (const [q, ok] of [['grid', 1], ['rows', 0], ['two', 1], ['seven', 1]]) { f.put('a quorum is', q); assert.equal(/pairs meet/.test(f.draw()), !!ok); }
  f.put('show', 'crash'); f.press('crash the next server'); f.press('crash the next server'); assert.match(f.draw(), /1 of 10 quorums is whole/); f.press('crash the next server'); assert.match(f.draw(), /no quorum is left\*\*/); f.put('chance p that a server is down', 0.6); assert.match(f.draw(), /worse than one server/); f.put('show', 'votes'); assert.match(f.draw(), /finds the newest/); f.put('votes for a write, w', 2); assert.match(f.draw(), /can miss the newest write/);
});
test('7.1 the numbers of the states: no path of C runs through them, and none touches the axis', () => {
  for (const [w, h] of [[213, 212], [300, 324], [500, 324]]) { const f = fake(), marks = [], paths = [], make = f.v.stage; f.v.stage = (o) => { const s = make(o); return o.title !== 'Where the replicas stand' ? s : new Proxy(s, { get: (q, k) => (k === 'text' ? (...a) => marks.push(a) : k === 'path' ? (...a) => paths.push(a) : q[k]) }); }; V.machineViz(f.v); f.put('show', 'late');
    const at = ([x, y]) => [((x + 2) / 15) * w, ((13 - y) / 20) * h];
    for (let z = 1; z <= 8; z++) for (let k = z; k <= 8; k++) { marks.length = paths.length = 0; f.put('entry that never reached C (0 = none)', z); f.put('entries done by C', k); f.draw(); const red = paths.find((p) => p[1].color === 'red')[0].map(at); assert.equal(marks.length, 9);
      for (const [str, x, y, o] of marks) { const c = at([x, y]), X = c[0] + o.dx, Y = c[1] + o.dy; assert.ok(X - 5 > 4, `${str} touches the axis`); for (let i = 1; i < red.length; i++) for (let u = 0; u <= 1; u += 0.01) { const p = red[i - 1][0] + (red[i][0] - red[i - 1][0]) * u, q = red[i - 1][1] + (red[i][1] - red[i - 1][1]) * u; assert.ok(Math.abs(p - X) > 4.5 || Math.abs(q - Y) > 5, `hole ${z}, C at ${k}: path through ${str} at width ${w}`); } } } }
});
test('7.4 every system on offer lies inside the chart for every p of the slider', () => {
  for (const S of M.SYSTEMS) { const K = M.killers(S); for (let i = 1; i <= 70; i++) { const p = i / 100, f = M.failure(K, p); assert.ok(f >= (p > 0.35 ? 1e-2 : 1e-9) && f <= 1, `${S.name} ${p} ${f}`); } }
});
