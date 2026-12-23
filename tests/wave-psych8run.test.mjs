import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as H from '../content/psych/ch08.run.shared.js';

const { rng } = H, near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} is not ${b}`);
const source = readFileSync(new URL('../content/psych/ch08.run.shared.js', import.meta.url), 'utf8');
/** The configs printed in the header of the module, so that the documentation cannot go stale. */
const EXAMPLES = Object.fromEntries([...source.slice(0, source.indexOf('@end')).matchAll(/@example (.+)\n([\s\S]+?)(?=\n\n@example|\n$)/g)].map(([, name, code]) => [name, new Function(...Object.keys(H), `return (${code});`)(...Object.values(H))]));
const tally = (list, f) => list.reduce((m, q) => { const k = f(q); m[k] = (m[k] ?? 0) + 1; return m; }, {});
const BASE = { plan: () => Array.from({ length: 6 }, (_, k) => ({ k, answer: 'a' })), practice: 0, answers: [{ value: 'a', keys: ['a'] }], phases: () => [{ name: 'wait', ms: 200 }, { name: 'go', ms: 500, go: true }], observer: () => ({ value: 'a', rt: 300 }) };
/** Runs frames of 1/60 s; at(f, session, t) may act before frame f. */
const drive = (s, frames, at = () => {}, step = 1000 / 60) => { let t = 1000; for (let f = 0; f < frames; f++) { t += typeof step === 'function' ? step(f) : step; at(f, s, t); s.frame(t); } return t; };

test('every example of the header runs, with whole and balanced plans', () => {
  assert.deepEqual(Object.keys(EXAMPLES), ['simple reaction', 'go/no-go', 'choice among places', 'pointing back and forth', 'deadline', 'naming colours', 'cue before a target', 'search display', 'flicker', 'moving display', 'letter stream', 'same or different', 'typing']);
  for (const [name, cfg] of Object.entries(EXAMPLES)) for (const seed of [1, 2, 3]) for (const hz of [60, 75, 90, 120, 144]) {
    const set = cfg.settings?.() ?? {}, plan = cfg.plan(rng(seed), set), rec = H.play(cfg, { seed, hz }), s = H.summarise(rec, H.rulesOf(cfg));
    assert.equal(s.shown, s.used + s.wrong + s.missed + s.dropped, name); assert.equal(rec.filter((q) => q.practice).length, (cfg.practice ?? 5) * plan.filter((q, i) => !i || q.block !== plan[i - 1].block).length + plan.filter((q) => q.practice).length, name);
    assert.deepEqual(tally(rec.filter((q) => !q.practice && q.status !== 'early'), (q) => JSON.stringify(q.trial)), tally(plan.filter((q) => !q.practice), (q) => JSON.stringify(q)), name); assert.ok(!rec.some((q) => q.late || q.missed), `${name} ${hz}`);
    assert.ok(s.used > 0.5 * s.shown, `${name}: ${H.describe(s)}`); assert.ok(!/NaN|undefined|Infinity/.test(H.describe(s) + H.ruleText(H.rulesOf(cfg))));
    for (const q of rec) for (const p of q.shown.slice(0, -1)) if (name !== 'moving display' || p.name === 'move') near(p.ms, p.planned, 1000 / hz + 0.01, `${name} ${p.name}`);
  }
});
test('the example results show what their observers put in', () => {
  const { records, cfg } = { cfg: EXAMPLES['same or different'], records: H.play(EXAMPLES['same or different'], { seed: 4 }) }, s = H.summarise(records, H.rulesOf(cfg));
  const m = H.byCell(s.rows.filter((q) => !q.trial.mirror), (q) => q.angle), xs = [0, 50, 100, 150], ci = H.slopeCI(xs, xs.map((a) => m.get(a))); assert.ok(ci.lo < 10 && ci.hi > 10); assert.equal(H.verdict(ci), 1);
  const go = H.play(EXAMPLES['go/no-go'], { seed: 2 }).filter((q) => !q.practice && q.trial.answer === null); assert.equal(go.length, 12); assert.ok(go.every((q) => (q.value === null ? q.correct && q.status === 'ok' && q.rt === null : q.correct === false && q.rt > 0)));
  const p = H.play(EXAMPLES['pointing back and forth'], { seed: 1 }); assert.equal(p.filter((q) => !q.practice).length, 72); assert.ok(p.every((q) => Number.isFinite(q.x)));
  const mv = H.play(EXAMPLES['moving display'])[0]; assert.deepEqual(mv.answers.map((q) => q.phase), ['count', 'noticed']); near(mv.answers[0].rt, 2000, 1e-6); near(mv.answers[1].since, 1500, 17); near(mv.shown[0].ms, 20000, 9);
  const st = H.play(EXAMPLES['letter stream'], { seed: 3 }).find((q) => q.trial.lag === 5); assert.equal(st.answers.length, 2); const items = st.shown.filter((q) => q.name === 'item'); assert.equal(items.length, st.trial.first + st.trial.lag + 3);
  const ph = EXAMPLES['letter stream'].phases(st.trial, rng(9)).filter((q) => q.name === 'item').map((q) => q.show); assert.ok(ph.every((c, i) => c !== ph[i - 1])); assert.notEqual(ph.at(-1), st.trial.b);
});
test('orders: seeded, whole, and obeying the rule for neighbours', () => {
  const q = H.cross({ a: [1, 2, 3], b: ['x', 'y'] }, 4); assert.equal(q.length, 24); assert.deepEqual(Object.values(tally(q, (x) => x.a + x.b)), [4, 4, 4, 4, 4, 4]); assert.notEqual(q[0], q[6]);
  const o = (s) => H.ordered(q, rng(s), (p, n) => p.a !== n.a); for (let s = 1; s < 60; s++) { const x = o(s); assert.equal(x.length, 24); assert.ok(x.every((t, i) => !i || t.a !== x[i - 1].a)); } assert.deepEqual(o(5), o(5)); assert.notDeepEqual(o(5), o(6));
  assert.throws(() => H.ordered([{ a: 1 }, { a: 1 }], rng(1), (p, n) => p.a !== n.a)); const ab = H.abba([1, 2, 3], rng(2)); assert.deepEqual(ab, ab.slice().reverse()); assert.equal(ab.length, 6);
  assert.deepEqual(H.play(EXAMPLES['naming colours'], { seed: 5 }), H.play(EXAMPLES['naming colours'], { seed: 5 }));
  const r = rng(3), w = Array.from({ length: 20000 }, () => H.foreperiod(r)); assert.ok(Math.min(...w) >= 600 && Math.max(...w) <= 3000); const left = (t) => w.filter((x) => x > t).length; near(left(1000) / left(700), left(1300) / left(1000), 0.03);
});
test('reaction time: from the frame of the drawing to the time stamp of the event', () => {
  const s = H.createSession({ ...BASE, ready: 100 }); s.resume(); let go = null, asked = null;
  drive(s, 400, (f, q, t) => { const c = q.current; if (c?.kind === 'trial' && c.go != null && c !== asked) { asked = c; go = c.go; assert.ok(q.answer('a', go + 211.5, { input: 'keyboard' })); assert.equal(q.now.name, 'gap'); } });
  assert.equal(s.state, 'done'); assert.equal(s.records.length, 6); for (const q of s.records) { near(q.rt, 211.5, 1e-9); assert.equal(q.correct, true); near(q.shown[0].ms, 200, 0.01); assert.equal(q.input, 'keyboard'); }
});
test('deadline, late reply, early reply, wrong answers', () => {
  const run = (obs, more = {}) => H.play({ ...BASE, ...more, observer: obs }); let k = 0;
  assert.ok(run(() => null).every((q) => q.status === 'timeout' && q.correct === false && q.rt === null)); assert.ok(run(() => ({ value: 'a', rt: 501 })).every((q) => q.status === 'timeout')); assert.ok(run(() => ({ value: 'a', rt: 499 })).every((q) => q.status === 'ok'));
  const e = run(() => ({ value: 'a', rt: k++ === 1 ? -60 : 300 })); assert.equal(e.length, 7); assert.equal(e[1].status, 'early'); assert.deepEqual(e.at(-1).trial, e[1].trial);
  k = 0; assert.equal(run(() => ({ value: 'a', rt: k++ === 1 ? -60 : 300 }), { early: 'drop' }).length, 6); assert.ok(run(() => [{ value: 'a', rt: -60 }, { value: 'a', rt: 250 }], { early: 'ignore' }).every((q) => q.status !== 'early')); assert.equal(run(() => ({ value: 'a', rt: -60 })).length, 10); // the repeats are limited
  const w = H.summarise(run(() => ({ value: 'b', rt: 300 }))); assert.equal(w.wrong, 6); assert.equal(w.dropped, 0);
});
test('late frames are seen and flagged; nothing is rushed afterwards', () => {
  const cfg = { ...BASE, plan: () => [{ answer: 'a' }], ready: 0.1, phases: () => [...Array.from({ length: 10 }, (_, i) => ({ name: `i${i}`, ms: 100 })), { name: 'ask', ms: 2000, go: true }] }, at = (n, extra) => H.play(cfg, { stall: (f) => (f === n ? extra : 0) })[0];
  assert.equal(at(-1, 0).late, false); let flagged = 0; for (let n = 8; n < 58; n++) { const q = at(n, 60); assert.ok(q.missed >= 1); if (q.late) flagged++; const ms = q.shown.map((p) => p.ms); assert.ok(ms.slice(0, 10).every((x) => x > 91), `frame ${n}: ${ms}`); } assert.ok(flagged >= 18, `${flagged}`); // 60 ms fit inside an item when they fall early in it
  let hidden = 0; for (let n = 8; n < 58; n++) { const q = at(n, 60); if (!q.late && q.shown.slice(0, 10).some((p) => Math.abs(p.ms - 100) > 9.5)) hidden++; } assert.equal(hidden, 0);
  const loose = { ...cfg, phases: () => [{ name: 'wait', ms: 500, loose: true }, { name: 'x', ms: 900, go: true }] }; for (let n = 5; n < 40; n++) { const q = H.play(loose, { stall: (f) => (f === n ? 90 : 0) })[0]; const second = q.shown[0].ms, doubt = q.late; assert.equal(doubt, n === 32, `frame ${n}, ${second}`); }
  const lost = H.createSession(BASE); lost.resume(); drive(lost, 200, () => {}, (f) => (f === 110 ? 1500 : 1000 / 60)); assert.equal(lost.state, 'paused'); assert.match(lost.why, /stood still/);
});
test('screens of 50 to 144 Hz: phases to the nearest frame, no drift over a stream', () => {
  const cfg = { ...BASE, ready: 500, plan: () => [{ answer: 'a' }], phases: () => [...Array.from({ length: 30 }, () => ({ name: 'i', ms: 100 })), { name: 'ask', ms: 2000, go: true }] };
  for (const hz of [50, 60, 75, 85, 90, 100, 120, 144]) { const q = H.play(cfg, { hz })[0], ms = q.shown.slice(0, 30).map((p) => p.ms); assert.equal(q.late, false, `${hz}`); near(ms.reduce((a, b) => a + b), 3000, 1000 / hz, `${hz}`); assert.ok(ms.every((x) => Math.abs(x - 100) <= 1000 / hz)); }
});
test('pause: seen trials come again later, unseen ones at once, once-only trials never', () => {
  const run = (more, when) => { const s = H.createSession({ ...BASE, ready: 100, ...more }); s.resume(); let hit = false; drive(s, 1500, (f, q, t) => { if (q.state === 'paused') { assert.equal(q.now.name, 'paused'); assert.equal(q.answer('a', t), false); q.resume(); } const c = q.current; if (c?.kind !== 'trial') return; if (!hit && c.trial.k === 2 && when(c)) { hit = true; q.pause('test'); return; } if (c.go != null && t - c.go > 250) q.answer('a', t); }); assert.equal(s.state, 'done'); return s.records; };
  const seen = run({}, (c) => c.go != null); assert.deepEqual(seen.map((q) => q.trial.k), [0, 1, 2, 3, 4, 5, 2]); assert.equal(seen[2].status, 'interrupted'); const sum = H.summarise(seen); assert.deepEqual([sum.shown, sum.used, sum.dropped], [7, 6, 1]); assert.equal(H.describe(sum), '7 trials: 6 used, 0 wrong, 1 dropped (1 interrupted).');
  assert.deepEqual(run({}, (c) => c.onset.length > 0 && c.go == null).map((q) => q.trial.k), [0, 1, 2, 3, 4, 5]); assert.deepEqual(run({ once: true }, (c) => c.go != null).map((q) => q.trial.k), [0, 1, 2, 3, 4, 5]);
  const s = H.createSession(BASE); s.resume(); drive(s, 100); s.stop(); assert.equal(s.state, 'stopped'); assert.equal(s.now, null); assert.equal(s.answer('a', 1e5), false); assert.equal(s.resume(), false);
});
test('blocks and rests', () => {
  const s = H.createSession({ ...BASE, ready: 50, gap: 50, rest: 4, practice: 2, plan: () => [0, 1].flatMap((block) => Array.from({ length: 6 }, (_, k) => ({ k, block, answer: 'a' }))) }); s.resume(); const why = [];
  drive(s, 3000, (f, q, t) => { if (q.state === 'paused') { why.push([q.why, q.records.length]); q.resume(); } const c = q.current; if (c?.go != null && c.kind === 'trial' && t - c.go > 200) q.answer('a', t); });
  assert.deepEqual(why, [['rest', 6], ['block', 8], ['rest', 14]]); assert.deepEqual(s.records.map((q) => +q.practice).join(''), '1100000011000000');
});
test('pointing: times run from tap to tap, and a pause puts in a fresh starting tap', () => {
  const cfg = EXAMPLES['pointing back and forth'], s = H.createSession({ ...cfg, plan: () => Array.from({ length: 6 }, (_, i) => ({ d: 80, w: 10, side: i % 2 ? 1 : -1 })), practice: 0 }, { seed: 1 }); s.resume(); let next = null, k = 0; const starts = [];
  drive(s, 1200, (f, q, t) => { if (q.state === 'paused') { q.resume(); next = null; } const c = q.current; if (c?.kind !== 'trial') return; next ??= t + 100; if (t >= next) { const x = c.trial.side * 40; if (c.starter) starts.push(c.trial.side); if (++k === 4) { q.pause('test'); return; } q.answer({ x, y: 0 }, next, { x, y: 0 }); next += 432.1; } });
  assert.equal(s.state, 'done'); const ok = s.records.filter((q) => q.status === 'ok'); assert.equal(ok.length, 6); for (const q of ok) { near(q.rt, 432.1, 1e-6); assert.ok(q.correct); } assert.deepEqual(ok.map((q) => q.trial.side), [-1, 1, -1, 1, -1, 1]); assert.equal(starts.length, 2);
});
test('flashes: three large changes in any second unless four are asked for, never more', () => {
  const alt = (on, off, n = 20) => Array.from({ length: n }, (_, i) => ({ ms: i % 2 ? off : on, big: true })); assert.equal(H.bigChanges(alt(400, 100)), 4); assert.equal(H.bigChanges(alt(240, 80)), 7); assert.equal(H.bigChanges(alt(800, 100)), 3); assert.equal(H.bigChanges([{ ms: 100 }]), 0);
  const go = (on, off, more) => H.play({ ...BASE, phases: () => alt(on, off).map((p, i) => ({ name: 'p', go: !i, ...p })), ...more }); assert.throws(() => go(400, 100), /4 large changes/); assert.throws(() => go(240, 80, { maxChanges: 9 }), /limit is 4/); go(400, 100, { maxChanges: 4 }); go(800, 100);
  const q = go(400, 100, { maxChanges: 4, observer: () => null, plan: () => [{}] })[0]; assert.ok(q.shown.length === 20);
});
test('exclusion rules: one reason each, errors apart, mixed input', () => {
  const t = (o) => ({ practice: false, status: 'ok', correct: true, rt: 400, input: 'keyboard', late: false, trial: {}, ...o }), rules = { min: 150, max: 1000, late: true, input: true, afterError: true };
  const s = H.summarise([t({ practice: true, input: 'touch' }), t(), t({ rt: 149 }), t({ rt: 1001 }), t({ late: true }), t({ input: 'touch' }), t({ correct: false }), t(), t(), t({ status: 'timeout', correct: false, rt: null }), t({ status: 'early', correct: null, rt: null }), t({ rt: 150 }), t({ rt: 1000 })], rules);
  assert.deepEqual(s.rows.map((q) => q.drop), [null, 'too fast', 'too slow', 'late picture', 'other input', 'wrong', 'after an error', null, 'no answer', 'too early', null, null]); assert.deepEqual([s.shown, s.used, s.wrong, s.missed, s.dropped], [12, 4, 1, 1, 6]);
  assert.equal(H.ruleText(rules), 'Fixed before the start: answers under 150 ms, answers over 1,000 ms, trials with a late picture, answers by another input than the first one and the trial after an error are dropped; wrong answers are counted and left out of the times.'); assert.match(H.ruleText({ min: 0, max: Infinity }), /start: wrong/); assert.equal(H.describe(H.summarise([])), '0 trials: 0 used, 0 wrong, 0 dropped.');
});
test('intervals: against theory, seeded, and honest about too few trials', () => {
  const r = rng(11), a = Array.from({ length: 60 }, () => r.normal(400, 80)), b = Array.from({ length: 60 }, () => r.normal(450, 80)), m = (x) => x.reduce((p, q) => p + q) / x.length, se = (x) => Math.sqrt(x.reduce((p, q) => p + (q - m(x)) ** 2, 0) / (x.length - 1) / x.length);
  const c = H.meanCI(a); near(c.value, m(a), 1e-9); near(c.hi - c.lo, 3.92 * se(a), 0.06 * 3.92 * se(a)); assert.deepEqual(c, H.meanCI(a)); const d = H.differenceCI(b, a); near(d.hi - d.lo, 3.92 * Math.hypot(se(a), se(b)), 4);
  assert.equal(H.meanCI([1, 2, 3, 4]).lo, null); assert.equal(H.verdict(H.meanCI([1, 2, 3, 4])), null); assert.equal(H.meanCI([]).value, null); assert.deepEqual(H.meanCI([300, 310, 305, 299, 320, NaN]).n, [5]); assert.equal(H.meanCI([300, 310, 305, 299, 320, NaN]).shown[0], 6);
  assert.deepEqual([H.verdict({ lo: 1, hi: 2 }), H.verdict({ lo: -2, hi: -1 }), H.verdict({ lo: 0, hi: 2 }), H.verdict({ lo: 1, hi: 2 }, 1.5)], [1, -1, 0, 0]);
  const xs = [1, 2, 4], cells = xs.map((x) => Array.from({ length: 30 }, () => 100 + 25 * x)); const f = H.slopeCI(xs, cells); near(f.value, 25, 1e-9); near(f.intercept, 100, 1e-9); near(H.slopeCI(xs, cells, { centre: 'median' }).value, 25, 1e-9);
});
test('intervals: how often they hold the truth, with skewed times and left-out trials', () => {
  const r = rng(77), N = 500, cover = (n, f) => { let k = 0; for (let j = 0; j < N; j++) if (f(n, j)) k++; return k / N; }, x = (add = 0) => (r() < 0.1 ? NaN : H.exGauss(r, 300 + add, 40, 100));
  const cell = (n, add) => Array.from({ length: n }, () => x(add)), o = (j) => ({ B: 400, seed: j + 1 });
  const mean20 = cover(20, (n, j) => { const c = H.meanCI(cell(n), o(j)); return c.lo <= 400 && c.hi >= 400; }), diff20 = cover(20, (n, j) => { const c = H.differenceCI(cell(n, 50), cell(n), o(j)); return c.lo <= 50 && c.hi >= 50; }), slope = cover(12, (n, j) => { const c = H.slopeCI([0, 1, 2, 3], [0, 1, 2, 3].map((q) => cell(n, 30 * q)), o(j)); return c.lo <= 30 && c.hi >= 30; });
  for (const [k, p] of Object.entries({ mean20, diff20, slope })) assert.ok(p > 0.9 && p < 0.98, `${k} ${p}`); if (process.env.SHOW) console.log({ mean20, diff20, slope });
});
test('a view without a browser: the runner is idle, has an example trial, and simulates', () => {
  const v = { render() {}, onCleanup() {}, invalidate() {} }, run = H.trialRunner(v, { el: { style: {} } }, EXAMPLES['choice among places']); assert.equal(run.state, 'idle'); assert.equal(run.now, null); assert.equal(run.start(), false); assert.equal(run.preview.name, 'lit'); assert.equal(run.preview.example, true); assert.equal(run.summary.shown, 0);
  assert.equal(run.simulate().summary.shown, 40); assert.equal(run.simulate(), run.simulate()); assert.equal(run.simulate({ n: 8 }).summary.shown, 80); assert.deepEqual(Object.keys(run.simulate().records[0]).sort(), ['answers', 'block', 'correct', 'input', 'late', 'missed', 'n', 'practice', 'rt', 'shown', 'status', 'trail', 'trial', 'value', 'x', 'y']);
});
test('nothing is stored, sent or shared', () => { const code = source.slice(source.indexOf('@end')); for (const w of ['localStorage', 'sessionStorage', 'indexedDB', 'fetch(', 'sendBeacon', 'XMLHttp', 'cookie', '.shareState(', 'v.input', 'v.slider', 'Math.random']) assert.ok(!code.includes(w), w); });
