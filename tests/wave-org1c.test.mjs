import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/org/ch01c.model.shared.js';
import * as D from '../content/org/ch01c.data.shared.js';
import * as V from '../content/org/ch01c.viz.js';
import chapter from '../content/org/ch01-c.js';

const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what ?? ''} ${a} against ${b}`), sum = (a) => a.reduce((s, x) => s + x, 0), eq = assert.deepEqual;
const item = (n) => chapter.items.find((i) => i.num === n), text = (n) => { const x = item(n); return [x.statement, x.idea, x.caption, x.scope].join('\n'); };

test('frames: electrons, charges that always add up to 0, moves that keep every pair', () => {
  const own = { o3: 18, no2: 5 + 12 + 4 + 3, co: 10, amide: 4 + 3 + 5 + 6 };
  for (const k in M.FRAMES) {
    const f = M.FRAMES[k]; assert.equal(f.electrons, own[k]); assert.equal(f.electrons, 2 * (sum(f.start) + (f.frozen ?? sum(f.extra)) + 0)); assert.equal(M.linksNeeded(k), 3);
    for (const s of M.drawings(k)) { assert.equal(sum(s), sum(f.start)); assert.equal(sum(M.ledger(k, s).map((a) => a.q)), 0); for (const a of M.ledger(k, s)) assert.equal(a.q, a.free - a.own); for (let j = 0; j < s.length; j++) for (const d of [-1, 1]) if (!M.blocked(s, j, d)) { const t = M.step(s, j, d); assert.equal(sum(t), sum(s)); assert.ok(t.every((x, i) => (M.isLink(i) ? x >= 1 && x <= 3 : x >= 0))); } }
    for (const b of M.best(k)) { const g = M.judge(k, b); eq([g.over, g.short], [0, 0]); assert.equal(b.filter((_, i) => i % 2).reduce((x, y) => x + y), 3); }
  }
  eq(M.best('co'), [[1, 3, 1]]); eq(M.charges('co'), [-1, 1]); eq(M.best('o3'), [[2, 2, 1, 1, 3], [3, 1, 1, 2, 2]]); eq(M.charges('o3', true), [-0.5, 1, -0.5]); eq(M.charges('no2', true), [-0.5, 1, -0.5]); eq(M.best('amide'), [[2, 2, 0, 1, 1]]); eq(M.charges('amide'), [0, 0, 0]);
  assert.ok(M.judge('co', [1, 3, 1]).wrong > 0); eq(M.ledger('co', [1, 2, 2]).map((a) => [a.q, a.around]), [[0, 6], [0, 8]]);
});
test('every best drawing can be reached by taps alone', () => {
  for (const k in M.FRAMES) for (const held of [0, M.FRAMES[k].start.length - 1]) {
    const seen = new Set(), todo = [{ s: M.FRAMES[k].start, held }], reached = new Set(); while (todo.length) { const x = todo.pop(), key = JSON.stringify(x); if (seen.has(key)) continue; seen.add(key); reached.add(JSON.stringify(x.s)); for (let j = 0; j < x.s.length; j++) todo.push(M.tap(x.s, x.held, j)); }
    for (const b of M.best(k)) assert.ok(reached.has(JSON.stringify(b)), `${k} ${b}`);
  }
  let x = { s: M.FRAMES.co.start, held: 2 }; x = M.tap(x.s, x.held, 1); x = M.tap(x.s, x.held, 1); eq(x, { s: [1, 3, 1], held: 2 });
});
test('dipoles of point charges against the table', () => {
  const s = (k, mean) => M.dipole(k, M.charges(k, mean)).size, R = (k) => D.DIPOLE[k].D / s(k, true);
  near(s('co'), 5.42, 0.005); near(1 / R('co'), 48, 0.5); near(s('o3'), 6.14, 0.005); near(s('o3', true), 3.22, 0.005); near(1 / R('o3'), 6.1, 0.05); near(s('no2', true), 2.7, 0.005); near(1 / R('no2'), 0.78, 0.005); assert.equal(s('amide'), 0);
  assert.ok(M.dipole('co', M.charges('co')).v[0] > 0, 'from C to O'); const P = M.places('amide'); near(Math.hypot(P[0][0] - P[2][0], P[0][1] - P[2][1]) ** 2, 1.21 ** 2 + 1.35 ** 2 - 2 * 1.21 * 1.35 * Math.cos((124.7 * Math.PI) / 180), 1e-9);
  for (const [k, c] of [['co', 2], ['o3', 16], ['no2', 128]]) assert.ok(Math.abs(100 * R(k) - c) < 1); // three different settings, all inside the slider
  assert.match(text('1.7'), /48 times and that of ozone 6 times[^]*0\.78/);
});
test('resonance forms keep electrons, charge and links; other molecules are legal but linked differently', () => {
  for (const k in M.CASES) {
    const forms = [0, ...M.formsOf(k)].map((p) => M.form(k, p)), c = M.CASES[k]; for (const f of forms) { assert.equal(M.chargeOf(f), c.charge); assert.equal(M.electronsOf(f), M.electronsOf(forms[1])); assert.equal(f.centre.around, f.p ? 8 : 6); for (const a of f.arms) assert.equal(a.around, a.el === 'H' ? 2 : 8); }
    const valence = 4 + sum(c.arms.map((a) => M.VALENCE[a.el] + a.h)) - c.charge; assert.equal(M.electronsOf(forms[0]), valence);
    const o = M.check(M.OTHER[k]), h = k === 'enolate' ? 1 : 0; assert.equal(sum(o.map((a) => a.q)), c.charge, k); assert.ok(o.every((a) => a.around === 8), k); assert.equal(sum(o.map((a) => M.VALENCE[a.el] + (a.h ?? 0))) - c.charge, valence, k);
    const el = (l) => l.sort().join(''); assert.equal(el(o.map((a) => a.el)), el(['C', ...c.arms.map((a) => a.el)].filter((e) => e !== 'H'))); assert.equal(sum(o.map((a) => a.h ?? 0)), sum(c.arms.map((a) => a.h)) + h);
    for (const p of [0, ...M.formsOf(k)]) for (let i = 0; i <= 3; i++) for (let j = 0; j <= 3; j++) { const r = M.push(k, p, i, j); assert.ok(r.why || [0, ...M.formsOf(k)].includes(r.p)); if (!r.why && r.p === p) assert.fail('a push that changes nothing'); }
  }
  eq(M.push('carbonate', 1, 2, 1), { p: 2 }); eq(M.push('carbonate', 2, 3, 2), { p: 3 }); eq(M.push('carbonate', 1, 0, 1), { p: 0 }); assert.match(M.push('carbonate', 1, 2, 0).why, /ten electrons/); assert.match(M.push('amide', 1, 3, 1).why, /CH₃/);
});
test('lengths: blends and what they ask for', () => {
  const a = (k, l, s) => 100 * M.asks(k, l, s); near(M.blend('CO', 1 / 3, 'small'), 1.353, 0.0005); near(M.blend('CO', 1 / 3, 'book'), 1.3, 1e-9); near(100 - a('CO', 1.21, 'small'), 2.3, 0.05); near(a('CN', 1.35, 'small'), 60.2, 0.05); near(3 * a('CO', 1.272, 'small'), 209, 0.6); near(100 * (1.471 - 1.35) / (1.471 - 1.3), 71, 0.5); assert.match(text('1.8'), /1\.30 Å[^.]*71% instead of 60%/); near(3 * a('CO', 1.272, 'book'), 156, 0.1);
  for (const s in D.REFS) for (const k in D.REFS[s]) { const [x, y] = D.REFS[s][k]; near(M.blend(k, 0, s), x, 1e-12); near(M.blend(k, 1, s), y, 1e-12); near(M.asks(k, M.blend(k, 0.37, s), s), 0.37, 1e-12); }
});
test('the paper: full text, word search, table', () => {
  assert.equal(M.find('Lebenskraft').length, 0); assert.equal(M.find('leben').length, 0); assert.equal(M.find('isomer').length, 0); assert.equal(M.find('organisch').length, 4); assert.equal(M.find('KÜNSTLICH').length, 4); assert.ok(M.FLAT.length > 850 && M.FLAT.length < 900); assert.equal(M.find('x').length, 0);
  for (const x of D.WOEHLER) { assert.ok(M.PAGES.includes(x.p)); if (x.bag) { const w = M.words(x.bag).map((z) => z.toLowerCase()); eq(w, [...w].sort()); } else assert.ok(x.en.length > 10); }
  const p = M.percent('berzelius', 1), W = M.percent('whole', 1), d = M.percent('modern', 1); for (const [q, r] of [[p, { N: 46.781, C: 20.198, H: 6.595, O: 26.425 }], [d, { N: 46.65, C: 20, H: 6.71, O: 26.64 }]]) for (const e in r) near(q[e], r[e], 0.006);
  for (const e of 'NCHO') { near(W[e], D.TABLE_1828.prout[e], 0.03); near(M.cut(p[e]), e === 'O' ? 26.42 : D.TABLE_1828.calc[e], 1e-9); } near(sum([...'NCHO'].map((e) => D.TABLE_1828.prout[e])), 99.945, 1e-9); near(sum([...'NCHO'].map((e) => D.TABLE_1828.calc[e])), 99.8, 1e-9);
  for (const s in D.WEIGHTS) for (const w of [0, 1, 2]) near(sum(Object.values(M.percent(s, w))), 100, 1e-9); assert.ok(D.VOICES.every((x, i) => !i || x.y >= D.VOICES[i - 1].y));
});
test('words in a row are found where the paper has them, and only there', () => {
  const at = (q) => M.find(q).map((x) => x.p); for (const [q, p] of [['organische Substanz', 254], ['identische Stoffe', 254], ['Atom Wasser', 256], ['vollkommen identische Stoffe', 254], ['sogenannten animalischen', 253], ['reinem aus Urin', 254]]) assert.ok(at(q).includes(p), q);
  eq(at('Wasser Atom'), []); eq(at('organische Lebenskraft'), []); eq(at('Zersetzungserscheinungen'), [253]); assert.equal(M.find('Erscheinungen').length, 1);
  // every neighbouring pair of the shown passages is found at its place, with both words marked
  M.FLAT.forEach((x, i) => { const y = M.FLAT[i + 1]; if (!y || x.bag || y.bag || x.piece !== y.piece) return; const c = (z) => z.w.replace(/[^\p{L}-]/gu, ''); if (!c(x) || !c(y)) return; const q = `${c(x)} ${c(y)}`; assert.ok(M.find(q).includes(x), q); eq(M.span(x, q), [x, y]); });
});
test('the drawn links are those of the named molecules', () => {
  const of = (name) => { const { f } = D.SUBSTANCES.find((x) => x.name === name), l = M.layout(f, true, true); assert.equal(l.lost.length + l.empty.length, 0, name); return M.neighbours(l, f.C); }, want = {
    'carbonic acid': ['=O =O'], 'prussic acid': ['#N H'], chloroform: ['Cl Cl Cl H'], acetonitrile: ['#N', 'H H H'], cyanogen: ['#N', '#N'], aldehyde: ['=O H', 'H H H'], 'acetyl chloride': ['=O Cl', 'H H H'], valeraldehyde: ['=O H', 'H H', 'H H', 'H H', 'H H H'], alcohol: ['H H O(1)', 'H H H'], 'acetic acid': ['=O O(1)', 'H H H'], 'glycolic acid': ['=O O(1)', 'H H O(1)'], 'oxalic acid': ['=O O(1)', '=O O(1)'], elayl: ['H H', 'H H'], benzene: Array(6).fill('H'), naphthalene: ['H', 'H', '', 'H', 'H', 'H', 'H', '', 'H', 'H'] };
  for (const k in want) eq(of(k), want[k], k);
  eq(M.neighbours(M.layout({ C: 2, H: 5, O: 1, N: 1 }, true, false), 2), ['=O N(2)', 'H H H']); assert.ok(D.SUBSTANCES.find((x) => x.name === 'angelic acid').note);
  // rings: each benzene carbon has one double link; naphthalene has ten ring neighbours and one link across
  for (const [n, d] of [[6, 4], [10, 7]]) { const m = Array(n).fill(0), links = new Map(); const add = (a, b) => { const k = [a, b].sort((p, q) => p - q).join('-'); links.set(k, (links.get(k) ?? 0) + 1); m[a]++; m[b]++; }; for (let i = 0; i + 1 < n; i++) add(i, i + 1); M.denser(n, d).forEach(([a, b]) => add(a[0], b[0])); assert.equal(links.size, n === 6 ? 6 : 11); assert.equal([...links.values()].filter((x) => x === 2).length, n / 2); assert.ok([...links.values()].every((x) => x < 3)); assert.equal(m.filter((x) => x === 4).length, n === 6 ? 0 : 2); }
  // any formula: every hand is used once, nothing is lost, and an atom sits on one carbon if there is room
  for (let C = 1; C <= 10; C++) for (let H = 0; H <= 22; H++) for (let O = 0; O <= 4; O++) for (let N = 0; N <= 2; N++) for (const [s, d] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const f = { C, H, O, N }, l = M.layout(f, !!s, !!d), units = [...l.got.values()].length + l.lost.length + 2 * l.tray.length; assert.equal(units, M.unitsOf(f), JSON.stringify(f)); assert.equal(l.hands.length, 2 * C + 2); assert.equal(l.got.size + 2 * l.pairs.length + l.empty.length, l.hands.length, JSON.stringify([f, s, d])); assert.ok(l.pairs.flat().every((x) => x >= 0)); if (l.R.ok) assert.equal(l.lost.length + l.empty.length, 0, JSON.stringify([f, s, d]));
  }
});
test('the count of 1858', () => {
  assert.equal(M.unitsOf({ C: 10, H: 18, O: 3 }) - M.open(10), 2); assert.equal(M.unitsOf({ C: 10, H: 18, O: 3 }) / 2, 12); for (const f of [{ H: 12 }, { H: 11, X: 1 }, { H: 10, X: 2 }, { H: 9, N: 1 }, { H: 10, O: 1 }, { H: 8, O: 2 }, { H: 6, O: 3 }]) assert.equal(M.unitsOf(f), 12);
  const ok = (s, d) => D.SUBSTANCES.map((x) => M.count(x.f, s, d).ok); eq(ok(false, false), D.SUBSTANCES.map((_, i) => i < 12)); eq(ok(true, false), D.SUBSTANCES.map((_, i) => i < 16)); assert.ok(ok(true, true).every(Boolean));
  // today’s structures: the formulas allowed with both switches are exactly the even ones with room, by hand for C2
  for (let H = 0; H <= 10; H++) for (let O = 0; O <= 4; O++) { if (!H && !O) continue; const r = M.count({ C: 2, H, O }, true, true).ok; assert.equal(r, H % 2 === 0 && H <= 6 + 0 * O || (H % 2 === 0 && H + 2 * O - 6 <= 2 * O), `${H} ${O}`); }
  assert.equal(M.count({ C: 1, O: 1 }, true, true).by, 'single'); const c = [[0, 0], [1, 0], [0, 1], [1, 1]].map((a) => M.census(6, ...a)); assert.ok(c[0].ok < c[1].ok && c[1].ok < c[2].ok && c[2].ok < c[3].ok && c[3].ok < c[3].all / 2);
  eq(M.recount({ C: 1, H: 4 }, 6, 8), { C: 2, H: 4, O: 0 }); eq(M.recount({ C: 2, H: 6, O: 1 }, 6, 8), { C: 4, H: 6, O: 2 });
});

/** A page without a browser: controls, stages that swallow drawing, one draw. */
function page(viz) {
  const ctl = [], states = {}; let draw, read, clicks = []; const add = (label, o) => { const c = { label, el: { hidden: false }, onChange: o.onChange, ...o, set(x) { this.value = x; } }; ctl.push(c); return c; };
  const chk = (k, a) => { for (const z of a.flat(4)) assert.ok(typeof z !== 'number' || Number.isFinite(z), `${String(k)} ${JSON.stringify(a)}`); for (const z of a) assert.ok(typeof z !== 'string' || !/NaN|undefined|null|\[object/.test(z), `${String(k)} ${z}`); };
  const stage = () => { const h = { handles: [], el: { style: {} }, width: 300, ctx: new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 7 }) : (...a) => chk(k, a)), set: () => true }), X: (x) => x, Y: (y) => y, o: undefined, onClick: (f) => clicks.push(f) }, s = new Proxy(h, { get: (t, k) => (k in t ? t[k] : (...a) => { chk(k, a); return s; }) }); return s; };
  const v = { stage, slider: (l, min, max, value, o = {}) => add(l, { min, max, value, ...o }), select: (l, opts, value, o = {}) => add(l, { opts: opts.map((x) => (typeof x === 'object' ? x.value : x)), value, ...o }), toggle: (l, value, o = {}) => add(l, { opts: [false, true], value, ...o }), input: (l, value, o = {}) => add(l, { opts: ['natur', 'x', '', 'Säure', 'zeigte', 'identische Stoffe', 'keine Lebenskraft hier im ganzen Text'], value, ...o }), button: (label, fn) => add(label, { fn }), shareState: (k, s) => { states[k] = s; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, legend(r) { const names = r.map((x) => x[1]); assert.equal(new Set(names).size, names.length); }, color: () => '', invalidate() {} };
  viz(v); return { ctl, states, put(l, x) { const c = ctl.filter((z) => z.label === l && !z.el.hidden)[0]; assert.ok(c, l); if (c.fn) c.fn(); else { c.value = x; c.onChange?.(x); } draw(); return read(); }, look() { draw(); return read(); } };
}
const plain = (s) => s.replace(/\*\*/g, ''), fine = (s, where) => { assert.ok(s && !/NaN|undefined|null|Infinity|\[object/.test(s), `${where}: ${s}`); assert.ok(plain(s).length <= 290, `${where}: ${plain(s).length} ${s}`); assert.ok(s.split('\n').length <= 3); };
for (const [name, viz] of [['1.7', V.lewisViz], ['1.8', V.resonanceViz], ['1.10', V.ureaViz], ['1.11', V.kekuleViz]]) test(`${name}: readouts at random settings`, () => {
  const p = page(viz), r = M.clamp && (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })(); fine(p.look(), name); const seen = new Set();
  for (let k = 0; k < 1500; k++) { const open = p.ctl.filter((c) => !c.el.hidden), c = k % 100 === 0 ? p.ctl[0] : open[1 + Math.floor(r() * (open.length - 1))]; if (c.fn) c.fn(); else { c.value = c.opts ? c.opts[k % 100 === 0 ? (k / 100) % c.opts.length : Math.floor(r() * c.opts.length)] : [c.min, c.max, Math.round(c.min + r() * (c.max - c.min))][Math.floor(r() * 3)]; c.onChange?.(c.value); } const s = p.look(); fine(s, `${name} ${p.ctl.filter((z) => !z.el.hidden && !z.fn).map((z) => `${z.label}=${z.value}`)}`); seen.add(s); for (const q of Object.values(p.states)) { const g = JSON.parse(JSON.stringify(q.get())); assert.ok(q.validate(g)); q.set(g); eq(q.get(), g); } }
  assert.ok(seen.size > 10);
});
test('captions, done in order', () => {
  const a = page(V.lewisViz); assert.match(a.look(), /4 of the 5 drawings/); assert.match(a.put('move it right →'), /Best by the three rules\*\*, together with its mirror image/); a.put('molecule', 'co'); a.put('move it right →'.replace('right →', 'left').replace('move it', '← move it')); assert.match(a.put('← move it left'), /the only one\. Yet it breaks rule 3/);
  assert.match(a.put('show', 'dipole'), /none of the four[^]*Too large: ozone and carbon monoxide\. Too small: nitromethane and formamide/); for (const [b, n] of [['fit ozone', 'ozone'], ['fit nitromethane', 'nitromethane'], ['fit CO', 'carbon monoxide']]) assert.ok(a.put(b).includes(`**${n}**`), b);
  for (let x = 0; x <= 1300; x++) { const s = a.put('count each formal charge as (%)', x / 10); assert.ok(!/table: \*\*[^*]* and /.test(s), s); }
  const b = page(V.resonanceViz); assert.match(b.look(), /Press push for form 2/); b.put('push'); b.put('a lone pair moves in from atom', '3'); assert.match(b.look(), /do not work:\*\* carbon would have ten/); assert.match(b.put('a bond pair moves out to atom', '2'), /form 3/); assert.match(b.put('push'), /All forms/); b.put('molecule', 'amide'); assert.match(b.put('a lone pair moves in from atom', '3'), /CH₃/); assert.match(b.put('move an atom too', true), /imidic acid/); b.put('show', 'weigh'); assert.match(b.look(), /for \*\*2%\*\*, the C–N length for \*\*60%/);
  b.put('measured in', 'calcite'); for (const i of [1, 2, 3]) b.put(`parts of form ${i}`, 5); assert.match(b.look(), /209%[^]*Equal weights give equal lengths/);
  const c = page(V.ureaViz); assert.match(c.look(), /4 words/); assert.match(c.put('Lebenskraft'), /no word/); assert.match(c.put('look for', 'organische Substanz'), /1 place\*\*/); assert.match(c.put('look for', 'neue Lebenskraft'), /not found/); c.put('show', 'table'); assert.match(c.look(), /no water, the largest/); assert.match(c.put('atoms of water added', 1), /0\.18[0-9]* points|0\.19 points/); c.put('cut off after two decimals', true); assert.match(c.put('read 26.24 as 26.42', true), /all four numbers agree[^]*With 26\.42 the column adds up to 99\.98; as printed it gives 99\.80/); assert.match(c.put('compare with', 'prout'), /0\.23 points[^]*99\.945, not 99\.875/); assert.match(c.put('atomic weights', 'whole'), /0\.0[123]\d* points/); assert.match(c.put('show', 'voices'), /Nothing is sorted/); assert.match(c.put('your reading', 'against'), /1 uses/);
  const d = page(V.kekuleViz); assert.match(d.look(), /fits the rule/); assert.match(d.put('substance named in the paper', 13), /2 units too many/); assert.match(d.put('O and N may hold other atoms', true), /fits because one unit/); d.put('substance named in the paper', 18); assert.match(d.look(), /8 units too few/); assert.match(d.put('carbon may be packed more densely', true), /4 extra links/); assert.match(d.put('hydrogen or chlorine atoms', 5), /never fits/); d.put('show', 'weights'); assert.match(d.look(), /None of the 4/); assert.match(d.put('one C weighs', '12'), /\*\*4 H[^]*2 of the 4/); assert.match(d.put('one O weighs', '16'), /4 of the 4/); d.put('show', 'texts'); d.put('text', '1'); assert.match(d.put('your mark', 'yes'), /first said by Kekulé, 19 May 1858/);
});
