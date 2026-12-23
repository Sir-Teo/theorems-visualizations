import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/toc/ch07a.model.shared.js'; import * as D from '../content/toc/ch07.data.shared.js'; import * as V from '../content/toc/ch07.viz.js'; import chapter from '../content/toc/ch07.js'; import syllabus from '../content/toc/syllabus.js';
const text = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')])), says = (n, ...parts) => parts.forEach((p) => assert.ok(text[n].includes(p), `${n} says ${p}`));
const pairs = (n) => '0'.repeat(n) + '1'.repeat(n), rand = (() => { let x = 7; return (n) => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return (x >>> 8) % n; }; })();
const zig = M.build(M.ZIGZAG, 'q0'), fast = { loopCheck: false };

test('plan: numbers, kinds, names, deps and title', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7); assert.equal(chapter.title, plan.title);
  for (const it of chapter.items) { const p = plan.items.find((x) => x.num === it.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); p.deps.forEach((d) => assert.ok(it.deps.includes(d), d)); }
});
test('7.1: the table on all short words, long random ones, and its step count', () => {
  // membership by counting, independent of the regular expression of the model
  const isL = (w) => w.length % 2 === 0 && [...w].every((c, i) => c === (i < w.length / 2 ? '0' : '1'));
  let n = 0; for (const w of M.words(14)) { n++; assert.equal(M.isPair(w), isL(w), w); assert.equal(M.runTM(zig, w, fast).status, isL(w) ? 'acc' : 'rej', w); } assert.equal(n, 32767); says('7.1', '32,767');
  for (let i = 0; i < 300; i++) { const k = 5 + rand(20), w = [...pairs(k)]; if (i % 2) w[rand(w.length)] = '01'[rand(2)]; const x = w.join(''); assert.equal(M.runTM(zig, x, fast).status, isL(x) ? 'acc' : 'rej', x); }
  for (let k = 0; k <= 30; k++) { const r = M.runTM(zig, pairs(k), fast); assert.equal(r.steps, 2 * k * k + 2 * k + 1); assert.ok(r.lo >= 0 && r.hi <= 2 * k); }
});
test('7.1: broken rules named in the caption', () => {
  const st = (i, c, w) => M.judge(M.build(M.broken(i, c), 'q0'), w); assert.deepEqual(M.ZIGZAG[1].slice(0, 2), ['q0', 'Y']); assert.equal(st(1, 'stay', '0101').got, 'acc'); assert.deepEqual(M.ZIGZAG[8].slice(0, 2), ['q2', 'X']); assert.equal(st(8, 'flip', '001').got, 'acc'); assert.deepEqual(M.ZIGZAG[6].slice(0, 2), ['q2', '0']); assert.equal(st(6, 'flip', '001').got, 'loop');
  let real = 0, latest = 0; for (let i = 0; i < 11; i++) for (const c of M.CHANGES.slice(1)) { const m = M.build(M.broken(i, c), 'q0'), R = M.words(8).map((w) => M.judge(m, w)); assert.ok(R.every((x) => ['acc', 'rej', 'loop'].includes(x.got)), 'every short word is settled'); const same = JSON.stringify(M.broken(i, c)) === JSON.stringify(M.ZIGZAG), bad = R.find((x) => !x.ok); assert.equal(M.idle(i, c), same); assert.equal(!bad, same, `harmless exactly when nothing changed: ${i} ${c}`); if (bad) { real++; latest = Math.max(latest, bad.w.length); } } assert.deepEqual([real, latest], [28, 4]); says('7.1', 'each of the 28 real changes', 'at most four letters'); assert.equal(M.trial('one', 5).wrong.length, 0);
});
test('7.2: the local rule rebuilds every honest history', () => {
  for (const w of M.words(6)) { const H = M.history(zig, w); H.rows.forEach((r) => assert.equal(r.cells.length, 9)); for (let t = 1; t < H.rows.length; t++) assert.deepEqual(M.faults(zig, H.rows[t - 1], H.rows[t]), [], w); assert.equal(H.rows.length, H.steps + 1); }
  assert.equal(M.configString(M.history(zig, '0011').rows[2]), 'X0[q1]11'); assert.equal(M.configString(M.history(zig, '').rows[0]), '[q0]␣');
});
test('7.2: every forgery is broken in exactly one step, at the forged cell', () => {
  for (let s = 1; s <= 600; s++) { const F = M.forge(zig, s), bad = F.rows.map((r, t) => (t ? M.faults(zig, F.rows[t - 1], r) : [])); assert.ok(!M.isPair(F.w)); assert.equal(M.runTM(zig, F.w).status, 'rej'); assert.equal(F.rows.at(-1).q, 'acc'); assert.equal(M.configString(F.rows[0]), `[q0]${F.w}`); assert.deepEqual(bad.map((b, t) => (b.length ? t : -1)).filter((t) => t >= 0), [F.at]); assert.deepEqual(bad[F.at], [F.cell]); }
});
test('7.2: no row of a forged history looks wrong by itself', () => {
  const honest = new Set(M.words(8).flatMap((w) => M.runTM(zig, w, { ...fast, trace: 200 }).trace.map((c) => M.configString({ q: c.q, h: c.h - c.lo, cells: c.cells })))); const seen = new Set();
  for (let s = 1; s <= 600; s++) { const F = M.forge(zig, s); F.rows.forEach((r) => assert.ok(honest.has(M.configString(r)), `${s}: ${M.configString(r)}`)); seen.add(`${F.w} ${F.at} ${F.cell} ${F.a}`); } assert.ok(seen.size > 30); says('7.2', 'each one also occurs in an honest run');
});
test('7.3: three machines, one language', () => {
  for (const k of ['stops', 'runs', 'bounces']) { const m = M.build(M.manner(k), 'q0'); for (const w of M.words(9)) { const r = M.runTM(m, w, { maxSteps: 600 }); assert.equal(r.status, M.isPair(w) ? 'acc' : { stops: 'rej', runs: 'timeout', bounces: 'loop' }[k], `${k} ${w}`); } }
  const m = M.build(M.manner('runs'), 'q0'), late = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((n) => M.runTM(m, pairs(n)).steps > 40); assert.equal(late.length, 5); assert.equal(M.runTM(m, pairs(4)).steps, 41);
});
test('7.3: the list of 5,417 machines, recomputed', () => {
  assert.equal(M.COUNT, 5417); assert.equal(D.CODES.length, 5 * 5417); assert.equal(D.TIMES.length, 5417); const hist = {}, seen = new Set(); let exact = 0, shifted = 0, none = 0, toLeft = 0;
  for (let i = 0; i < M.COUNT; i++) {
    const code = M.codeOf(i), k = M.kindOf(i), t = M.timeOf(i), f = M.film(code, k === 'n' ? 90 : 60); seen.add(code); assert.equal(M.packCode(code), D.CODES.slice(5 * i, 5 * i + 5));
    if (k === 'h') { assert.equal(f.halts, t, code); hist[t] = (hist[t] ?? 0) + 1; continue; }
    assert.equal(f.halts, null); const c = M.certificate(f.rows); if (k === 's' && c.by < 0) toLeft++; if (k === 'n') { none++; assert.equal(c, null); continue; } assert.equal(c.kind, k); assert.equal(c.to, t, code); if (k === 'e') exact++; else shifted++;
    // the proof predicts all later rows: the same state, and the head moved by the same amount
    const p = c.to - c.from; for (let r = c.from; r + p < f.rows.length; r++) { assert.equal(f.rows[r].q, f.rows[r + p].q); assert.equal(f.rows[r].h + c.by, f.rows[r + p].h); assert.equal(f.rows[r].at(f.rows[r].h), f.rows[r + p].at(f.rows[r + p].h)); }
  }
  assert.equal(seen.size, 5417); assert.equal(toLeft, 1557); assert.ok(2 * toLeft > shifted); says('7.3', 'more than half of the shifted repeats in the list below go left'); assert.deepEqual([exact, shifted, none], [526, 3027, 92]);
  // published halting times (Coq-BB5 enumeration)
  assert.deepEqual(hist, { 1: 1, 2: 2, 3: 12, 4: 49, 5: 168, 6: 299, 7: 394, 8: 351, 9: 212, 10: 120, 11: 67, 12: 38, 13: 22, 14: 16, 15: 5, 16: 4, 17: 3, 18: 4, 19: 2, 20: 2, 21: 1 }); assert.equal(Object.values(hist).reduce((a, b) => a + b), 1772);
  assert.equal(M.census(21, true, true).open, 109); assert.equal(M.census(28, true, true).open, 93); assert.equal(M.census(29, true, true).open, 92); assert.equal(M.census(40, false, false).open, 3645); says('7.3', '1,772', '3,645', '109', 'limit of 29 to 92', 'other 92');
});
test('7.3: the block of ones grows by one, for every length tried', () => {
  const f = M.film(V.FIRST.n, 2000).rows; let t = 0; for (let k = 0; t < f.length; k++) { const r = f[t]; let ones = 0; for (let c = r.lo; c <= r.hi; c++) ones += r.at(c); assert.equal(r.q, 'A'); assert.equal(ones, k); assert.equal(r.at(r.h), 0); for (let c = 1; c <= k; c++) assert.equal(r.at(r.h + c), 1); t += 2 * k + 2; } says('7.3', '$2k+2$');
});
test('7.4: the three programs', () => {
  for (const w of M.words(12)) if (w) { const r = M.runTask('inc', w), k = w.match(/1*$/)[0].length; assert.equal(M.output(r), (parseInt(w, 2) + 1).toString(2).padStart(w.length, '0')); assert.equal(r.steps, w.length + 2 + k); }
  for (let n = 1; n <= 12; n++) { let s = 0; for (let k = 0; k < 2 ** n; k++) s += M.runTask('inc', k.toString(2).padStart(n, '0')).steps; assert.equal(s / 2 ** n, n + 3 - 2 ** -n); }
  for (const w of M.words(10)) { const r = M.runTask('copy', w); assert.equal(M.output(r), `${w}#${w}`); assert.equal(r.steps, 2 * (w.length + 1) ** 2); }
  for (let a = 0; a <= 12; a++) for (let b = 0; b <= 12; b++) { const r = M.runTask('mul', [a, b]); assert.equal(r.status, 'acc'); assert.equal(M.output(r), '1'.repeat(a * b)); assert.equal(r.steps, a * a * b * b + a * b * b + 4 * a * b + a * a + 4 * a + b + 2); } const ties = []; for (let a = 0; a <= 8; a++) for (let b = a + 1; b <= 8; b++) if (M.runTask('mul', [a, b]).steps === M.runTask('mul', [b, a]).steps) ties.push([a, b]); assert.deepEqual(ties, [[2, 5]]); says('7.4', '2 × 5 and 5 × 2 happen to tie');
  for (const t of Object.keys(M.TASKS)) for (const r of M.TASKS[t].rules) assert.ok(M.TASKS[t].jobs.some((j) => j[2].split(' ').includes(r[0])), `${t} ${r[0]} belongs to a job`);
});
test('7.4: drafts for 0ⁿ1ⁿ0ⁿ', () => {
  const by = (d) => Array.from({ length: 13 }, (_, n) => M.trial(d, n)); const one = by('one'), two = by('two'), blind = by('blind'), member = (w) => { const n = w.length / 3; return Number.isInteger(n) && [...w].every((c, i) => c === (i >= n && i < 2 * n ? '1' : '0')); };
  for (const w of M.words(9)) assert.equal(M.isTriple(w), member(w)); assert.deepEqual(one.map((t) => t.wrong.length), [0, 0, 0, 0, 0, 0, 1, 0, 0, 4, 0, 0, 13]); assert.equal(one[6].wrong[0], '001010'); assert.ok(two.every((t) => !t.wrong.length)); assert.ok(blind.some((t) => t.wrong.length)); assert.equal(two.reduce((s, t) => s + 2 ** t.n, 0), 8191);
  for (const D_ of [one, two, blind]) for (const t of D_) for (const w of t.wrong) assert.ok(t.accepted.includes(w), 'all errors are wrong acceptances');
  for (let i = 0; i < 200; i++) { const n = 4 + rand(5), w = [...'0'.repeat(n) + '1'.repeat(n) + '0'.repeat(n)]; if (i % 4) { const a = rand(3 * n), b = rand(3 * n); [w[a], w[b]] = [w[b], w[a]]; } const x = w.join(''); assert.equal(M.runTM(M.draftMachine.two, x, fast).status, member(x) ? 'acc' : 'rej', x); }
});

/* ── the views without a browser ── */
function mount(viz, W = 290) {
  const ctl = {}, stages = [], shared = {}, buttons = {}; let legend, draw, read, S, last; const c = (l, x, extra = {}) => (ctl[l] = { value: x, el: {}, set(y) { this.value = y; }, ...extra });
  const stage = (o) => { const H = o.height * 0.72; const s = { o, width: o.full ? W : W, height: H, el: { style: {} }, view: { x: o.x, y: o.y }, X: (x) => x, Y: (y) => y, ctx: new Proxy({}, { get: (_, k) => (...a) => { if (['fillRect', 'strokeRect', 'lineTo', 'moveTo'].includes(k)) a.forEach((z) => assert.ok(Number.isFinite(z), `${String(k)} in ${o.title}`)); }, set: () => true }), setView: (x, y) => { s.view = { x, y }; }, setScale: (q) => { s.view = { x: q.x, y: q.y }; }, setTicks() {}, textPx: (t, x, y) => { assert.ok(!/NaN|undefined/.test(t), t); assert.ok(x >= 0 && x <= s.width && y >= 0 && y <= H, `${t} at ${x}, ${y} in ${o.title}`); }, dot: (x, y) => { const v = s.view; assert.ok(x >= v.x[0] && x <= v.x[1] && y >= v.y[0] && y <= v.y[1], `${o.title}: ${x}, ${y} outside`); } }; stages.push(s); return new Proxy(s, { get: (t, k) => (k in t ? t[k] : () => {}) }); };
  const steps = (o) => { let fr = o.frames(), i = 0; S = { el: {}, playing: false, pause() {}, get i() { return i; }, get n() { return fr.length; }, get frame() { return fr[i] ?? {}; }, set(k) { i = Math.min(fr.length - 1, k); }, reset() { fr = o.frames(); i = 0; } }; return S; };
  viz({ stage, steps, color: () => '', select: (l, o, x, e = {}) => c(l, x, { options: o.map((q) => q.value), onChange: e.onChange }), slider: (l, a, b, x, o = {}) => c(l, x, { a, b, onChange: o.onChange, fmt: o.fmt }), toggle: (l, x) => c(l, x), input: (l, x, o = {}) => c(l, x, { onChange: o.onChange }), button: (l, f) => { const b = {}; buttons[l] = f; last = b; return b; }, shareState: (k, a) => { shared[k] = a; }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; } });
  const go = (set = {}, at) => { for (const [k, x] of Object.entries(set)) { assert.ok(ctl[k], k); ctl[k].value = x; ctl[k].fmt?.(x); ctl[k].onChange?.(x); } if (at !== undefined) S.set(at); draw(); const r = read(); assert.ok(!/NaN|undefined|Infinity|\[object/.test(r), r); assert.ok(r.replace(/\*\*/g, '').length <= 260 && r.split('\n').length <= 3, `${r.length}: ${r}`); return r; };
  return { go, next: last, ctl, buttons, shared, S: () => S, legend: () => legend.map((x) => x.slice(0, 2).join(':')).join('|') };
}
test('7.1 view', () => {
  const m = mount(V.machineViz), I = 'your word (0s and 1s, up to 10)', R = 'rule to change'; assert.match(m.go(), /Start: q0 reads 0, writes X.*\n.*accepted after 13 steps/); assert.match(m.go({}, 13), /Accepted after 13/); assert.match(m.go({ [I]: '' }), /writes ␣, stays and accepts.*\n.*empty word: accepted after 1 step\./); assert.match(m.go({ [I]: '12x01111111111' }), /Only the first ten/); assert.match(m.go({ [I]: '1' }), /After 0 steps there is no rule for q0 reading 1: rejected/);
  for (const w of ['', '1', '0011', '0000011111', '0101010101', '0000000000']) for (let i = 1; i <= 11; i++) for (const ch of M.CHANGES) for (const at of [0, 3, 999]) m.go({ show: 'break', [I]: w, [R]: i, change: ch }, at);
  assert.match(m.go({ [R]: 2, change: 'stay', [I]: '0011' }), /1 of 63\*\*.*18 of the 511.*\n.*as it should be/); m.buttons['next wrong word'](); assert.equal(m.ctl[I].value, '0101'); assert.match(m.go(), /0101: accepted; it should be rejected/); assert.ok(!/gold/.test(m.legend())); m.go({ [R]: 7, change: 'flip' }); assert.match(m.legend(), /gold/); assert.match(m.go({ change: 'none' }), /0 of 63/); assert.ok(!/red/.test(m.legend()));
  for (let i = 1; i <= 11; i++) for (const ch of M.CHANGES.slice(1)) { const r = m.go({ [R]: i, change: ch }), idle = /This change alters nothing/.test(r); assert.equal(idle, M.idle(i - 1, ch)); assert.equal(!/red/.test(m.legend()), idle); assert.equal(m.next.hidden, idle); } assert.match(m.go({ [R]: 2, change: 'keep' }), /alters nothing:\*\* the rule already writes what it reads/);
  assert.match(m.legend(), /ink:framed/); m.go({ [I]: '000111' }); assert.ok(!/ink:framed/.test(m.legend())); assert.match(m.go({ [I]: '000001111100' }), /Only the first ten/);
});
test('7.2 view', () => {
  const m = mount(V.historyViz), I = 'your word (0s and 1s, up to 6)', C = 'middle cell of the three'; for (const w of ['', '0', '1', '0011', '000111', '010101', '000000']) for (let j = -1; j <= 7; j++) for (const at of [0, 1, 7, 99]) m.go({ show: 'rule', [I]: w, [C]: j }, at); assert.match(m.go({ [I]: '0011', [C]: 1 }, 2), /Row 3 of 14: X0\[q1\]11\nRow 3 has X 0 \[q1\]1 around cell 1\. So row 4 must have 0 under the head in state q2 there\. It has\./);
  assert.match(m.legend(), /gold/); m.go({}, 99); assert.ok(!/gold/.test(m.legend()), 'no frame below the last row');
  let longest = 0; for (let k = 0; k < 60; k++) { const F = M.forge(zig, m.shared.forgery.get().seed); m.go({ show: 'forged', 'compare every pair of rows': false, [C]: 1 }); const r = m.go({ [C]: F.cell - 1, 'compare every pair of rows': true }, F.at - 1); longest = Math.max(longest, r.length); assert.match(r, /forged\.\*\*/); assert.match(r, new RegExp(`1 is broken: into row ${F.at + 1}\\.`)); assert.match(m.go({}, 99), /Last row/); m.buttons['another forged history'](); }
  for (const machine of ['zigzag', 'palin', 'parity']) for (let L = 2; L <= 28; L += 2) { const r = m.go({ show: 'far', machine, 'length of the word': L }), rows = +r.match(/\*\*([\d,]+) rows/)[1].replace(',', ''); assert.equal(rows, { zigzag: (L * L) / 2 + L + 2, palin: ((L + 1) * (L + 2)) / 2 + 1, parity: L + 2 }[machine]); }
});
test('7.3 view', () => {
  const m = mount(V.verdictViz), W = 'when no rule fits, the machine', T = 'time limit (steps)', L = 'time limit for each machine (steps)', E = 'look for exact repeats', S = 'look for shifted repeats'; assert.match(m.go(), /4 accepted, 0 rejected, 33 still running.*\n.*5 will be accepted later, 28 never/); assert.match(m.go({ [T]: 150 }), /9 accepted, 0 rejected, 28.*\n.* 0 will be accepted later, 28 never/); assert.match(m.go({ [W]: 'stops' }), /9 accepted, 28 rejected, 0 still running.*\nEvery/); for (const w of ['stops', 'runs', 'bounces']) for (const t of [0, 1, 40, 41, 144, 145, 150]) m.go({ [W]: w, [T]: t });
  for (const t of [1, 20, 21, 29, 40]) for (const e of [false, true]) for (const s of [false, true]) m.go({ show: 'census', [L]: t, [E]: e, [S]: s }); assert.match(m.go({ [L]: 20 }), /1 will still halt/); assert.match(m.go({ [L]: 29 }), /\*\*1,772 halted\*\*, 526 .* 3,027 .*\*\*92 without/);
  for (const k of ['h', 'e', 's', 'n']) { m.go({ show: 'proof', machine: k }); for (let i = 0; i < 60; i++) { m.go(); m.buttons['another machine of this kind'](); } } assert.throws(() => m.shared.machine.set({ pick: 0 })); assert.match(m.go({ machine: 'e' }), /Rows 8 and 12 are the same.*\nSo the next 4/); assert.match(m.go({ machine: 'h' }), /step 21/);
});
test('7.4 view', () => {
  const m = mount(V.programViz), I = '0s and 1s (up to 10; copying: 6)', A = 'first number', B = 'second number', N = 'a number to write', D_ = 'machine for 0ⁿ1ⁿ0ⁿ', U = 'test all words up to this length'; assert.match(m.go(), /1011 becomes 1100, that is 11 \+ 1 = 12, \*\*8 steps/);
  for (const show of ['run', 'grow']) for (const task of ['inc', 'copy']) for (const w of ['', '0', '1111111111', '0101']) for (const at of [0, 1, 5, 9999]) m.go({ show, task, [I]: w }, at); for (const show of ['run', 'grow']) for (let a = 0; a <= 5; a++) for (let b = 0; b <= 5; b++) for (const at of [0, 1, 40, 9999]) m.go({ show, task: 'mul', [A]: a, [B]: b, [N]: 1 }, at); assert.match(m.go({ show: 'grow', [A]: 3, [B]: 2, [N]: 25 }), /97 steps.*from 7 to 97.*\n25 takes 25 cells in unary, 5 in binary \(11001\)/);
  assert.match(m.go({ show: 'run', [A]: 2, [B]: 5 }), /2 × 5 = 10.*209 steps\*\*\. The other order, 5 × 2, takes just as long\./); assert.match(m.go({ [A]: 3, [B]: 2 }), /97 steps.*takes 95\./);
  assert.match(m.go({ [A]: 0, [B]: 2 }, 0), /After 0 steps: look for a 1 .*\nWhole run: 0 × 2 = 0, the tape is left blank, \*\*4 steps/); assert.equal(m.legend(), 'teal:look for a 1 of the first number and use it up|purple:clean up|gold:now');
  const ones = '1'.repeat(14); assert.match(m.go({ task: 'inc', [I]: ones }), /1024.*Only the first ten/); assert.match(m.go({ task: 'copy' }), /111111#111111.*Only the first six/); assert.match(m.go({ show: 'grow' }), /6 letters.*Only the first six/); assert.match(m.go({ task: 'inc' }), /10 digits.*Only the first ten/); assert.ok(!/Only/.test(m.go({ [I]: '1111111111' }))); assert.ok(!/Only/.test(m.go({ show: 'run', task: 'copy', [I]: '111111' })));
  for (const d of ['one', 'blind', 'two']) for (let u = 0; u <= 12; u++) { m.go({ show: 'test', [D_]: d, [U]: u }); for (let k = 0; k < 6; k++) { m.buttons['show the next wrong word'](); const r = m.go(); if (/should be rejected/.test(r) && d === 'one') assert.match(r, /exactly like/); if (d === 'two' || (d === 'one' && u < 6)) { assert.match(r, /no wrong answer/); assert.ok(!/should be rejected/.test(r), r); } } } assert.match(m.go({ [D_]: 'one', [U]: 0 }), /1 word tested/);
  // draft 2: a wrong word always leaves letters behind
  for (let n = 0; n <= 10; n++) for (const w of M.trial('blind', n).wrong) { const f = M.runTM(M.draftMachine.blind, w, { trace: 3000, ...fast }).trace.find((q) => q.q === 'skip'); assert.match(f.cells, /[01]/, w); }
});
