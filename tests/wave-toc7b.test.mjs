import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/toc/ch07b.model.shared.js';
import * as V from '../content/toc/ch07b.viz.js';
import chapter from '../content/toc/ch07-b.js';
import * as math from '../assets/js/viz/math.js';

const words = function* (letters, longest) { let L = ['']; for (let k = 0; k <= longest; k++) { yield* L; L = L.flatMap((w) => [...letters].map((c) => w + c)); } };
const count = (letters, longest) => [...words(letters, longest)].length;
const T = Object.fromEntries(chapter.items.map((i) => [i.num, [i.statement, i.idea, i.caption, i.scope].join('\n')]));
const says = (n, ...parts) => parts.forEach((p) => assert.ok(T[n].includes(p), `${n} lacks “${p}”`));
let seed = 7; const rnd = (n) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) % n; };
const random = (letters, n) => Array.from({ length: n }, () => letters[rnd(letters.length)]).join('');
// definitions of the languages that share no code with the model
const LANG = { abc: (w) => { const c = (x) => w.split(x).length - 1; return c('a') === c('b') && c('b') === c('c') && !/ba|ca|cb/.test(w); }, pal: (w) => { for (let i = 0, j = w.length - 1; i < j; i++, j--) if (w[i] !== w[j]) return false; return true; }, reg: (w) => !w.includes('10') };

test('7.5 many tapes, the generated one-tape machine and the hand-made one agree with the definition', () => {
  assert.equal(count('abc', 7), 3280); assert.equal(count('01', 10), 2047); says('7.5', '3280', '2047');
  for (const [id, L] of Object.entries(M.LANGS)) {
    const S = M.simulator(L.many), check = (w) => { const yes = LANG[id](w), a = M.runK(L.many, w), b = S.run(w), c = M.run1(L.one, w); for (const r of [a, b, c]) assert.equal(r.status, yes ? 'acc' : 'rej', `${id} ${w}`); assert.equal(b.rounds, a.steps, `${id} ${w} steps`); };
    for (const w of words(L.alphabet, id === 'abc' ? 7 : 10)) check(w);
    for (let i = 0; i < 60; i++) check(random(L.alphabet, 12 + rnd(20)));
    for (let i = 0; i < 20; i++) { const x = random('01', 9 + rnd(9)); if (id === 'pal') { check(x + M.rev(x)); check(`${x}1${M.rev(x)}`); } }
    for (const n of [5, 9, 13]) check(L.word(n));
    assert.ok(S.states < 200, 'a finite control');
  }
});
test('7.5 the tape of the one-tape machine always spells the tapes of the other', () => {
  for (const [id, w] of [['abc', 'aabbcc'], ['pal', '01110'], ['pal', '011'], ['reg', '0011']]) {
    const L = M.LANGS[id], many = M.runK(L.many, w, { trace: true }), one = M.simulator(L.many).run(w, { trace: true }); let r = -1;
    for (const f of one.trace) {
      if (f.round === r || f.q === 'acc' || f.q === 'rej') continue; r = f.round;
      const parts = f.cells.join('|').split('#').slice(1, -1).map((p) => p.split('|').filter(Boolean)), S = many.trace[r]; assert.equal(parts.length, L.many.k);
      parts.forEach((p, i) => { const at = p.findIndex((c) => c.endsWith('·')); assert.equal(p.filter((c) => c.endsWith('·')).length, 1); p.forEach((c, j) => assert.equal(c[0], S.tapes[i].get(S.heads[i] + j - at) ?? '_')); });
    }
    for (let i = 1; i < one.trace.length; i++) assert.ok(Math.abs(one.trace[i].h - one.trace[i - 1].h) <= 1);
  }
});
test('7.5 closed forms, quoted counts, and the quadratic upper bound', () => {
  for (const n of [1, 2, 5, 9, 16, 32]) { assert.equal(M.runK(M.ABC3, M.LANGS.abc.word(n)).steps, 3 * n + 4); assert.equal(M.runK(M.PAL2, '0'.repeat(n)).steps, 3 * n + 2); assert.equal(M.run1(M.PAL1, '0'.repeat(n)).steps, (n + 1) * (n + 2) / 2); assert.equal(M.runK(M.REG2, '0'.repeat(n)).steps, n + 1); }
  assert.equal(M.run1(M.PAL1, '0'.repeat(256)).steps, 33153);
  const got = (id, w) => [M.runK(M.LANGS[id].many, w).steps, M.simulator(M.LANGS[id].many).run(w).moves];
  assert.deepEqual(got('abc', M.LANGS.abc.word(32)), [100, 28590]); assert.deepEqual(got('pal', '0'.repeat(96)), [290, 95357]); assert.deepEqual(got('reg', M.LANGS.reg.word(96)), [97, 19313]);
  says('7.5', '28 590 moves for 100', '95 357 for 290', '19 313 for 97');
  for (const [id, L] of Object.entries(M.LANGS)) for (const n of [1, 4, 16, 32]) { const w = L.word(n), T0 = M.runK(L.many, w).steps, k = L.many.k, l = (k + 1) * (T0 + 2) + w.length; assert.ok(M.simulator(L.many).run(w).moves <= (2 * k + 2) * (l + 2) * (T0 + 1)); }
  const r = [8, 16, 32].map((n) => { const w = M.LANGS.reg.word(n * 3), t = M.runK(M.REG2, w).steps; return [M.simulator(M.REG2).run(w).moves / t ** 2, M.run1(M.REG1, w).steps / t]; });
  assert.ok(Math.abs(r[2][0] / r[1][0] - 1) < 0.05); r.forEach(([, q]) => assert.equal(q, 1));
});
test('7.5 crossing sequences: correct machine all different, fast machine fooled', () => {
  const all = Array.from({ length: 16 }, (_, i) => i.toString(2).padStart(4, '0'));
  for (const w of words('01#', 6)) assert.equal(M.run1(M.PAL1, w).status === 'acc', LANG.pal(w), w);
  for (const w of words('01#', 6)) if (LANG.pal(w)) assert.equal(M.run1(M.FAST, w).status, 'acc');
  for (let b = 4; b <= 12; b++) {
    const c = all.map((x) => M.crossings(M.run1(M.PAL1, M.padded(x), { path: true }).path, b).join(' ')); assert.equal(new Set(c).size, 16);
    const f = all.map((x) => M.crossings(M.run1(M.FAST, M.padded(x), { path: true }).path, b).join(' ')); assert.equal(new Set(f).size, 4);
    all.forEach((x, i) => all.forEach((y, j) => { if (i !== j && f[i] === f[j]) { const w = M.padded(x).slice(0, b) + M.padded(y).slice(b); assert.ok(!LANG.pal(w)); assert.equal(M.run1(M.FAST, w).status, 'acc'); } }));
  }
  const run = M.run1(M.PAL1, M.padded('0110'), { path: true }); let sum = 0; for (let b = -2; b < 20; b++) sum += M.crossings(run.path, b).length; assert.equal(sum, run.steps - 1);
  for (const m of [8, 16, 32]) { const p = M.run1(M.PAL1, M.padded('0'.repeat(m)), { path: true }).path; let low = 1e9; for (let b = m; b <= 3 * m; b++) low = Math.min(low, M.crossings(p, b).length); assert.equal(low, 2 * m + 1); }
});

test('7.6 searches agree with the language; counts of the fact file', () => {
  assert.equal(count('01', 7), 255); says('7.6', '255 words', '4094', '18 434', '258 replayed steps', '39th', 'after 70 replayed steps', 'only 17 steps');
  const has = (w) => /1..1/.test(w);
  for (const w of words('01', 7)) {
    const a = M.byAddress(M.PICKER, w), d = M.depthFirst(M.PICKER, w, { max: 1e5 }), e = M.byAddress(M.ROAMER, w, { longest: 8 }); assert.equal(a.status, has(w) ? 'acc' : 'rej', w); assert.equal(d.status, a.status); assert.equal(e.status, has(w) ? 'acc' : 'open');
    assert.equal(M.depthFirst(M.ROAMER, w, { max: 60 }).status, 'open'); assert.match(M.depthFirst(M.ROAMER, w, { max: 60 }).log.at(-1).address, /^1+$/);
    const nodes = M.tree(M.PICKER, w, 9); assert.equal(nodes.some((n) => n.status === 'acc'), has(w));
  }
  const x = M.byAddress(M.PICKER, '0101100'); assert.equal(x.log.length - 1, 39); assert.equal(x.total, 70); assert.equal(M.depthFirst(M.PICKER, '0101100').total, 17);
  const y = M.byAddress(M.PICKER, '1110000000', { longest: 12 }); assert.equal(y.log.length - 1, 4094); assert.equal(y.total, 10345);
  assert.equal(Math.max(...M.levels(M.PICKER, '1110000000', 11).map((l) => l.branches)), 4);
  const walk = M.levels(M.WALKER, '', 12), write = M.levels(M.SCRIBE, '', 12); walk.forEach((r, d) => { assert.equal(r.branches, 2 ** d); assert.equal(r.different, d + 1); assert.equal(write[d].different, 2 ** d); });
  assert.equal(walk[5].replay, 258); assert.equal(walk[10].replay, 18434);
  assert.equal(M.byAddress(M.SCRIBE, '', { longest: 5 }).total, 258);
});

test('7.6 a copy as long as the address is enough: a run of d steps reads at most the first d letters', () => {
  const follow = (m, w, address) => { let n = { q: m.start, h: 0 }; const T = new Map([...w].map((c, i) => [i, c])); let k = 0; for (const d of address) { const r = m.rules.get(`${n.q} ${T.get(n.h) ?? '_'}`)?.[d - 1]; if (!r || n.q === 'acc') break; T.set(n.h, r[1]); n = { q: r[0], h: n.h + { L: -1, R: 1, S: 0 }[r[2]] }; k++; } return `${n.q} ${n.h} ${k}`; };
  for (const m of [M.PICKER, M.ROAMER]) for (const w of ['0101100', '1110000', '1111111', '0000']) for (let L = 1; L <= 7; L++) for (let k = 0; k < 2 ** L; k++) { const a = [...k.toString(2).padStart(L, '0')].map((d) => +d + 1); assert.equal(follow(m, w.slice(0, L), a), follow(m, w, a)); }
});

test('7.7 the recogniser halves and takes 5n + 1; printing order is max(place, steps)', () => {
  for (let i = 1; i <= 300; i++) { let n = BigInt(i), k = 0; const seen = new Set(); while (n !== 1n && !seen.has(n) && k++ < 300) { seen.add(n); n = n % 2n ? 5n * n + 1n : n / 2n; } const r = M.recognise(i, 3000), truth = n === 1n ? 'acc' : seen.has(n) ? 'endless' : 'open'; if (r.status === 'open') assert.notEqual(truth, 'acc', `${i}`); else assert.equal(r.status, truth, `${i}`); }
  const strings = [...words('01', 6)].slice(0, 100); strings.forEach((w, k) => assert.equal(M.stringAt(k + 1), w));
  const { prints } = M.dovetail(400, 400), seen = new Set(), order = []; // replay the rounds honestly
  for (let n = 1; n <= 72; n++) for (let i = 1; i <= n; i++) { const r = M.run1(M.FIVE, M.stringAt(i), { max: n }); if (r.status === 'acc' && !seen.has(i)) { seen.add(i); order.push([i, n]); } }
  assert.deepEqual(prints.filter((p) => p.round <= 72).map((p) => [p.i, p.round]), order);
  assert.deepEqual(prints.slice(0, 6).map((p) => p.i), [1, 2, 4, 8, 16, 3]); assert.equal(M.recognise(3, 100).steps, 24); says('7.7', 'needs 24 steps', 'after strings 4, 8 and 16');
  const c = { acc: 0, endless: 0, open: 0 }; for (let i = 1; i <= 128; i++) c[M.recognise(i, 2000).status]++; assert.deepEqual(c, { acc: 25, endless: 21, open: 82 }); says('7.7', 'accepts 25', 'For 21 more', 'other 82');
  assert.equal(M.recognise(7, 1e6).status, 'open');
  let n = 5; const orbit = []; for (let k = 0; k < 13; k++) { orbit.push(n); n = n % 2 ? 5 * n + 1 : n / 2; } assert.equal(orbit.filter((q) => q === 13).length, 2);
});

test('7.8 two stacks and one queue agree with the tape; counts', () => {
  for (const [m, letters, longest, is] of [[M.ANBN, '01', 10, (w) => { const n = w.length / 2; return w === '0'.repeat(Math.ceil(n)) + '1'.repeat(Math.ceil(n)); }], [M.ABC1, 'abc', 7, LANG.abc], [M.PAL1, '01', 9, LANG.pal]]) for (const w of words(letters, longest)) {
    const want = is(w) ? 'acc' : 'rej', t = M.run1(m, w), s = M.twoStacks(m, w), q = M.oneQueue(m, w); assert.equal(t.status, want, w); assert.equal(s.status, want, w); assert.equal(q.status, want, w); assert.equal(s.steps, t.steps); assert.equal(q.steps, t.steps); assert.ok(s.ops <= 4 * s.steps);
  }
  const w = '0'.repeat(32) + '1'.repeat(32); assert.equal(M.run1(M.ANBN, w).steps, 2113); assert.equal(M.twoStacks(M.ANBN, w).ops, 6273); assert.equal(M.oneQueue(M.ANBN, w).ops, 67649); says('7.8', '2113', '6273', '67 649');
  assert.ok(M.oneQueue(M.ANBN, w + '').ops / M.oneQueue(M.ANBN, '0'.repeat(16) + '1'.repeat(16)).ops > 7);
});
test('7.8 the stacks spell the tape at every step, and so does the queue', () => {
  for (const [m, w] of [[M.ANBN, '000111'], [M.ABC1, 'aabbcc'], [M.PAL1, '01110'], [M.PAL1, '0110']]) {
    const t = M.run1(m, w, { trace: true }).trace, s = M.twoStacks(m, w, { trace: true }).trace, clean = (x) => x.replace(/^_+/, ''), end = (x) => x.replace(/_+$/, '');
    t.forEach((f, i) => { let l = '', r = ''; for (let p = -5; p < f.h; p++) l += f.tape.get(p) ?? '_'; for (let p = f.h; p < 14; p++) r += f.tape.get(p) ?? '_'; assert.equal(clean(s[i].L.join('')), clean(l)); assert.equal(end([...s[i].R].reverse().join('')), end(r)); });
    for (const g of M.oneQueue(m, w, { trace: true }).trace) { if (g.note === 'turn') continue; const f = t[g.n], k = g.Q.indexOf('$'); assert.equal(g.hold, f.tape.get(f.h) ?? '_'); const left = g.edge ? g.Q : g.Q.slice(k + 1), right = g.edge ? [] : g.Q.slice(0, k); let l = '', r = ''; for (let p = -5; p < f.h; p++) l += f.tape.get(p) ?? '_'; for (let p = f.h + 1; p < 14; p++) r += f.tape.get(p) ?? '_'; assert.equal(clean(left.join('')), clean(l)); assert.equal(end(right.join('')), end(r)); }
  }
});
test('7.8 each one-stack machine errs, on the words named', () => {
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 8; j++) for (let k = 0; k <= 8; k++) { const w = 'a'.repeat(i) + 'b'.repeat(j) + 'c'.repeat(k); assert.equal(M.oneStack(M.STACK_AB, w).status === 'acc', i === j); assert.equal(M.oneStack(M.STACK_BC, w).status === 'acc', j === k); }
  for (const w of words('abc', 7)) { assert.equal(M.oneStack(M.STACK_AB, w).status === 'acc', /^a*b*c*$/.test(w) && w.split('a').length === w.split('b').length, w); assert.equal(M.oneStack(M.STACK_BC, w).status === 'acc', /^a*b*c*$/.test(w) && w.split('b').length === w.split('c').length, w); }
});

/* Run each view without a browser: a stand-in for v that keeps controls, legend and readout. */
function mount(viz, width) {
  const C = {}, out = { C, legend: [], dots: [], ticks: {} }; let draw, read; const frames = [];
  const ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true });
  const stage = (o) => { const s = { o, el: { style: {} }, ctx, width: o.full || width < 600 ? width : width / 2, height: o.height * (width < 560 ? 0.72 : 1), xr: o.x ?? [0, 1], yr: o.y ?? [0, 1], resize() { if (o.aspect) this.height = Math.min(900, Math.max(80, this.width * o.aspect)); }, begin() {}, X(x) { return (x - this.xr[0]) / (this.xr[1] - this.xr[0]) * this.width; }, Y(y) { return this.height - (y - this.yr[0]) / (this.yr[1] - this.yr[0]) * this.height; }, setView(x, y) { if (x) this.xr = x; if (y) this.yr = y; [...this.xr, ...this.yr].forEach((q) => assert.ok(Number.isFinite(q))); },
    textPx(t, x, y) { assert.ok(!/undefined|NaN|null/.test(t), t); assert.ok(x >= 0 && x <= this.width + 1 && y >= 0 && y <= this.height + 1, `text “${t}” at ${x}, ${y} outside ${this.width} × ${this.height} in ${this.title ?? o.title}`); }, setTitle(t) { this.title = t; } };
    const inside = (x, y, what) => { const e = 1e-9; assert.ok(Number.isFinite(x) && Number.isFinite(y) && x >= this_(s).xr[0] - e && x <= s.xr[1] + e && y >= s.yr[0] - e && y <= s.yr[1] + e, `${what} (${x}, ${y}) off the plot ${o.title}: ${s.xr} × ${s.yr}`); };
    s.dot = (x, y, d = {}) => { inside(x, y, 'dot'); out.dots.push([o.title, x, y, d]); }; s.dots = s.path = (pts) => pts.forEach(([x, y]) => inside(x, y, 'point')); s.rect = (a, b, c, d) => { inside(a, b, 'corner'); inside(c, d, 'corner'); };
    s.setTicks = (x) => { if (Array.isArray(x)) out.ticks[o.title] = { x, gap: Math.min(...x.slice(1).map((t, i) => s.X(t) - s.X(x[i]))) }; };
    for (const k of ['setLabels', 'hline', 'vline', 'vband', 'hband', 'line', 'text', 'corner']) s[k] = () => {}; return s; };
  const this_ = (s) => s, ctl = (label, value, o = {}) => { const c = { el: { hidden: false }, value, set(x) { c.value = x; } }; c.pick = (x) => { c.value = x; o.onChange?.(x); }; return (C[label] = c); };
  const v = { stage, select: (l, opts, x, o) => { const c = ctl(l, x, o); c.options = opts.map((p) => p.value ?? p); return c; }, slider: (l, a, b, x, o) => Object.assign(ctl(l, x, o), { min: a, max: b }), input: ctl, button: (l, f) => { const b = { hidden: false, click: f }; C[l] = b; return b; },
    steps(o) { let f = o.frames, i = o.start ?? 0; const s = { el: {}, get i() { return i; }, get n() { return f.length; }, get atEnd() { return i >= f.length - 1; }, set(k) { i = Math.max(0, Math.min(f.length - 1, k)); }, reset(g) { f = g; i = 0; }, pause() {} }; C.steps = s; return s; },
    render: (f) => { draw = f; }, readout: (f) => { read = f; }, legend: (r) => { out.legend = r; }, color: () => '#000', M: math, rng: math.rng };
  viz(v); out.go = () => { out.dots = []; draw(0); const t = read(); assert.ok(t && !/undefined|NaN|null|Infinity/.test(t), t); assert.ok(t.length <= 330, `${t.length}: ${t}`); assert.ok(t.split('\n').length <= 3); const labels = out.legend.map((r) => r[1]); assert.equal(new Set(labels).size, labels.length); return t; }; return out;
}
const along = (m) => { const n = m.C.steps.n; for (const i of new Set([0, 1, 2, n >> 2, n >> 1, n - 2, n - 1])) { if (i < 0) continue; m.C.steps.set(i); m.go(); } return m.go(); };
for (const width of [290, 1100]) test(`views at width ${width}: every state draws inside its panel and reads true`, () => {
  let m = mount(V.tapesViz, width); m.go();
  for (const [id, list] of [['abc', ['', 'a', 'aabbcc', 'abc', 'cab', 'aabbccaabbcc', 'xyz']], ['pal', ['', '0', '0110', '0111', '010101010101', '011010010110']], ['reg', ['', '0011', '10']]]) { m.C.language.pick(id); for (const w of list) { m.C.word.pick(w); const t = along(m), clean = [...w].filter((c) => M.LANGS[id].alphabet.includes(c)).join(''); assert.match(t, LANG[id](clean) ? /Both accept/ : /Both reject/, `${id} ${w}: ${t}`); assert.ok(m.ticks['What each simulated step costs'].gap >= 20, `step numbers too close: ${id} ${w}`); } m.C['next simulated step'].click(); }
  m.C.show.pick('cost'); for (const id of ['abc', 'pal', 'reg']) { m.C.language.pick(id); for (const n of [1, 5, 32]) { m.C['size $n$'].value = n; m.go(); } }
  m.C.show.pick('cross'); for (const f of ['pal', 'fast']) { m.C.machine.pick(f); for (const x of [0, 6, 15]) for (const b of [4, 8, 12]) { m.C['$x$'].value = x; m.C['line after cell'].value = b; assert.match(m.go(), f === 'pal' ? /16 different/ : /4 different[\s\S]*look alike/); } }
  m = mount(V.treeViz, width); m.go();
  for (const how of ['address', 'deep']) for (const kind of ['stops', 'roams']) { m.C.order.pick(how); m.C.machine.pick(kind); for (const w of ['', '1', '0000', '0101100', '1111111', '1110000']) { m.C.word.pick(w); const t = along(m), yes = /1..1/.test(w); assert.match(t, how === 'deep' && kind === 'roams' ? /never returns/ : yes ? /Accepted/ : kind === 'stops' ? /reject/ : /neither accepts nor rejects/, `${how} ${kind} ${w}: ${t}`); } }
  m.C.show.pick('grow'); for (const c of ['walk', 'write']) for (const d of [1, 5, 12]) { m.C['each step'].pick(c); m.C['depth $d$'].value = d; m.go(); }
  m = mount(V.printViz, width); for (let i = 0; i < 72; i++) { m.C.steps.set(i); m.go(); }
  m.C.show.pick('naive'); for (const b of [10, 11, 34, 35, 43, 44, 45, 300, 3000, 30000]) { m.C['steps spent'].value = b; const t = m.go(); const printed = +t.match(/has printed \*\*(\d+)/)[1], ends = [4, 11, 35, 44]; assert.equal(printed, ends.filter((e) => e <= b).length); assert.equal(/never stops/.test(t), b > 44, `${b}: ${t}`); if (ends.includes(b)) assert.ok(t.includes(`just finished string ${printed}; string ${printed + 1} is next`), t); else assert.ok(t.includes(b > 44 ? 'on string 5' : `still busy with string ${printed + 1}.`), t); }
  m.C.show.pick('ask'); m.C.printer.pick('dove'); m.C['printed so far'].value = 5; m.C['ask for place'].value = 3; assert.match(m.go(), /No answer/); m.C['printed so far'].value = 6; assert.match(m.go(), /Yes/);
  m.C.printer.pick('length'); for (const a of [1, 5, 120]) for (const k of [1, 5, 30]) { m.C['ask for place'].value = a; m.C['printed so far'].value = k; const t = m.go(); if (/\*\*No:/.test(t)) assert.ok(!LANG.pal(M.stringAt(a))); if (k === 30) assert.match(t, LANG.pal(M.stringAt(a)) ? /Yes/ : /\*\*No:/); }
  m = mount(V.storeViz, width); m.go();
  for (const mode of ['stacks', 'queue']) { m.C.show.pick(mode); for (const [id, list] of [['two', ['', '0', '1', '01', '000111', '000011111', '0000']], ['three', ['', 'c', 'aabbcc', 'aaabbbccc', 'abcabc']]]) { m.C['machine for'].pick(id); for (const w of list) { m.C.word.pick(w); along(m); const rings = m.dots.filter(([title, , , o]) => title === 'Work on accepted words' && o.hollow), named = m.legend.filter(([, l]) => l.startsWith('rings')); assert.equal(named.length > 0, rings.length > 0, w); if (w.length < 2) assert.equal(rings.length, 0); if (named.length) assert.equal(/rejected/.test(named[0][1]), !['01', '000111', 'aabbcc', 'aaabbbccc'].includes(w)); } } }
  m.C.show.pick('one'); for (const d of ['ab', 'bc', 'two', 'queue']) for (const i of [0, 3, 6]) for (const j of [0, 3, 8]) for (const k of [0, 3, 8]) { m.C.store.pick(d); m.C['number of a'].value = i; m.C['number of b'].value = j; m.C['number of c'].value = k; const t = m.go(); if (d === 'two' || d === 'queue') assert.match(t, /none wrongly/); }
});
