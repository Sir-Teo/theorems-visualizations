import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/crypto/ch07b.model.shared.js';
import * as D from '../content/crypto/ch07b.data.shared.js';
import * as V from '../content/crypto/ch07b.viz.js';
import chapter from '../content/crypto/ch07-b.js';
import syllabus from '../content/crypto/syllabus.js';

const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`);
const item = (n) => chapter.items.find((i) => i.num === n), text = (n) => { const i = item(n); return [i.statement, i.idea, i.caption, i.scope].join('\n'); };

test('entries follow the plan', () => {
  const plan = syllabus.chapters.find((c) => c.n === 7).items; assert.deepEqual(chapter.items.map((i) => i.num), ['7.9', '7.10', '7.12', '7.13']);
  for (const i of chapter.items) { const p = plan.find((q) => q.num === i.num); assert.equal(i.name, p.name); assert.equal(i.kind, p.kind); for (const d of p.deps) assert.ok(i.deps.includes(d)); const words = i.statement.replace(/\$\$[^]*?\$\$/g, ' ').split(/\s+/).length; assert.ok(words >= 60 && words <= 150, `${i.num}: ${words} words`); }
});
test('7.9: orders divide the group size, and the test is exact', () => {
  const phi = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((a) => M.gcd(a, n) === 1).length;
  for (const p of [7, 11, 13, 19, 23, 31, 37, 43, 71, 101, 107, 127, 211]) {
    const o = M.orders(p); for (const d of M.divisors(p - 1)) assert.equal(o.filter((e) => e[1] === d).length, phi(d)); assert.ok(o.every((e) => (p - 1) % e[1] === 0));
    for (const [a, d] of o) assert.equal(M.tests(a, p).every((t) => t.value !== 1), d === p - 1); near(M.share(p), phi(p - 1) / (p - 1), 1e-15);
  }
  assert.equal(M.generator(21), null); assert.equal(Math.max(...M.orders(21).map((e) => e[1])), 6); assert.equal(M.units(21).length, 12); assert.equal(M.generator(1019), 2); assert.equal(Math.round(M.share(1019) * 1018), 508);
  const pass = (qs) => M.units(211).filter((a) => M.tests(a, 211).every((t) => t.value !== 1 || !qs.includes(t.q))).length; assert.deepEqual([pass([2, 3]), pass([2, 3, 5]), pass([2, 3, 5, 7])], [70, 56, 48]);
  const s = M.shares(3000); assert.equal(s.length, 428); assert.ok(s.every((e) => e.share <= 0.5)); assert.equal(s.reduce((a, b) => (b.share < a.share ? b : a)).p, 2311); near(M.share(2311), 0.208, 0.0005);
});
test('7.9: the 2048-bit prime of RFC 3526', () => {
  const P = D.P2048, q = (P - 1n) / 2n; assert.equal(P.toString(2).length, 2048); assert.ok(M.isPrime(P) && M.isPrime(q)); assert.equal(P % 8n, 7n); // formula: the block above the last 64 bits holds π
  assert.equal(P >> 1984n, (1n << 64n) - 1n); assert.equal(P & ((1n << 64n) - 1n), (1n << 64n) - 1n); assert.equal(Number((P >> 1920n) & ((1n << 64n) - 1n)).toPrecision(12), (Math.PI * 2 ** 62).toPrecision(12));
  for (let a = 2; a <= 61; a++) { const w = M.modpow(BigInt(a), q, P); assert.equal(w === 1n, M.jacobi(a, P) === 1, String(a)); assert.ok(w === 1n || w === P - 1n); }
});
test('7.10: instances, reductions and searches', () => {
  let real = 0; for (let s = 1; s <= 400; s++) { const I = M.instance(467, s); assert.equal(M.modpow(4, I.x, 467), I.X); assert.equal(M.modpow(I.Y, I.x, 467), I.K); assert.equal(M.modpow(I.X, I.y, 467), I.K); if (I.real) { real++; assert.equal(I.Z, I.K); } } near(real / 400, 0.5, 0.08);
  for (const p of [107, 467, 2039]) assert.equal(new Set(M.powers(4, p, (p - 1) / 2)).size, (p - 1) / 2);
  for (let m = 2; m <= 120; m++) { const w = M.settled('walk', m, 2039), t = M.settled('table', m, 2039), T = Math.floor(m / 2); assert.equal(w, m - 1); assert.equal(t, Math.min(1019, T * (m - T))); assert.ok(Math.max(w, t) <= M.ceiling(m, 1019) * 1019 + 1e-9, String(m)); }
  assert.equal(M.settled('table', 64, 2039), 1019); assert.ok(M.settled('table', 63, 2039) < 1019); assert.equal(M.chance.table(60, 224), -106);
  // the ceiling's key step: two different a + b·x agree for at most one x when q is prime
  const q = 11; for (let a = 0; a < q; a++) for (let b = 0; b < q; b++) if (a || b) { let n = 0; for (let x = 0; x < q; x++) if ((a + b * x) % q === 0) n++; assert.ok(n <= 1); }
});
test('7.10: the table counts every element it computes', () => {
  // a separate run that lists the elements: g^1…g^T, then g^x·g^(jT), each one a product of two elements already known
  const q = 1019, solves = (m) => { const T = Math.floor(m / 2); let n = 0; for (let x = 0; x < q; x++) { const known = new Set(Array.from({ length: T }, (_, i) => i + 1)); let made = T, hit = false; for (let j = 0; made < m; j++, made++) if (known.has((x + j * T) % q)) hit = true; assert.equal(made, m); if (hit) n++; } return n; };
  for (const m of [2, 3, 17, 40, 63, 64]) assert.equal(M.settled('table', m, 2039), solves(m), String(m)); assert.equal(solves(64), 1019);
});
test('7.10: the ceiling needs a prime order; the curve records are the successive maxima', () => {
  // order 2^10: the logarithm bit by bit, with far fewer elements than the ceiling would ask for
  const n = 2 ** 10, ex = (y) => { let x = 0, ops = 0; for (let i = 0; i < 10; i++) { let e = (y - x + n) % n; for (let k = 0; k < 9 - i; k++) { e = (2 * e) % n; ops++; } if (e) x += 2 ** i; ops++; } return [x, ops]; }; for (const y of [0, 1, 777, 1023]) { assert.equal(ex(y)[0], y); assert.ok(ex(224)[1] < 60); }
  for (const s of [D.FIELD, D.CURVE]) for (let i = 1; i < s.length; i++) assert.ok(s[i][0] > s[i - 1][0] && s[i][1] > s[i - 1][1]); assert.ok(D.CURVE.some((r) => r[1] === 113)); assert.match(text('7.10'), /needs a \*\*prime\*\* order/); assert.match(item('7.10').credit, /Nechaev.*Shoup/);
});
test('7.13: direction of the line, the law at the real order, cost of 16 bits per half', () => {
  const G = M.TOYS.p47, h = M.modpow(4, 9, 47); for (const [x, y] of [[3, 4], [12, 20]]) assert.equal(M.digest(G, h, x, y), M.digest(G, h, M.mod(x - 9, 23), y + 1)); assert.match(text('7.13'), /moves it \$a\$ places to the left/);
  assert.equal(Math.round(2 ** M.repeatLaw(10)), 31); for (const [k, m] of D.REPEATS) near(m / 2 ** M.repeatLaw(k), 1, 0.05); near((15 * 1.75 + 1) / 32, 0.85, 0.005);
});
test('7.12: exact advantages', () => {
  for (const p of [11, 23, 47, 59, 83]) { near(M.exact(p, false, 'xy').advantage, 0.5, 1e-12); near(M.exact(p, false, 'alone').advantage, 0.25, 1e-12); assert.equal(M.exact(p, true, 'xy').advantage, 0); assert.equal(M.exact(p, true, 'alone').advantage, 0); }
  // brute force over every x, y, z for p = 23
  const G = M.group(23, false); let real = 0, rand = 0; for (let x = 0; x < 22; x++) for (let y = 0; y < 22; y++) { if (M.says(G, 'xy', x, y, (x * y) % 22)) real++; for (let z = 0; z < 22; z++) if (M.says(G, 'xy', x, y, z)) rand++; } assert.deepEqual([real, rand], [484, 5324]);
  const t = M.played(23, false, 'xy', 1).at(-1); assert.equal(t.real, t.yesReal); near(t.yesRandom / t.random, 0.5, 0.04); assert.equal(t.real + t.random, M.MAXROUNDS);
  for (const r of [2, 3, 5, 7, 11, 41]) for (const [x, y] of [[4, 7], [0, 3], [13, 40]]) { const a = M.accepted(r, x, y); assert.ok(a.real); assert.equal(a.n * r, a.of); assert.equal(a.want, (x * y) % r); }
});
test('7.12: the code m or −m', () => {
  for (const p of [7, 11, 19, 23, 31, 43, 47]) { const h = (p - 1) / 2, c = Array.from({ length: h }, (_, i) => M.encode(i + 1, p)); assert.ok(c.every((e) => e !== null && M.symbol(e, p) === 1)); assert.equal(new Set(c).size, h); c.forEach((e, i) => assert.equal(M.decode(e, p), i + 1)); }
  for (const p of [13, 17, 29, 37, 41]) for (let m = 1; m < p / 2; m++) assert.equal(M.encode(m, p), null);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((m) => M.encode(m, 23)), [1, 2, 3, 4, 18, 6, 16, 8, 9, 13, 12]);
});
test('7.13: every collision gives the logarithm; the exceptions are the two named', () => {
  for (const key of ['p23', 'p47']) { const G = M.TOYS[key]; for (const a of [0, 1, 5, 9]) { const h = M.modpow(G.g, a, G.p); for (let x = 0; x < G.n; x++) for (let y = 0; y < G.n; y++) { const R = M.solve(G, h, [3, 4], [x, y]); if (R.kind === 'one') assert.deepEqual([R.logs, R.found], [[a], [a]]); else assert.ok(R.kind === 'same' || R.kind === 'differ', R.kind); } assert.equal(M.solve(G, h, [3, 4], [3 + G.n, 4]).kind, 'wrap'); } }
  const G = M.TOYS.all23, sizes = new Set(); for (const a of [1, 4, 9, 11]) { const h = M.modpow(5, a, 23); for (let x = 0; x < 22; x++) for (let y = 0; y < 22; y++) { const R = M.solve(G, h, [3, 4], [x, y]); if (R.logs.length) { assert.ok(R.logs.includes(a) && R.found.length === 1 && R.found[0] === a); sizes.add(R.logs.length); } } } assert.deepEqual([...sizes].sort((a, b) => a - b), [1, 2, 11]);
  // the example of the fact file: p = 2039, h = 4^777
  const B = { p: 2039, n: 1019, g: 4 }, h = M.modpow(4, 777, 2039); assert.deepEqual(M.solve(B, h, [0, 21], [13, 0]).logs, [777]);
});
test('7.13: sizes, random collisions, trapdoor, cost', () => {
  for (const s of M.SIZES) { assert.ok(M.isPrime(s.p) && M.isPrime(s.q)); assert.equal(s.q.toString(2).length, s.k); const a = s.q / 3n, x = s.q / 5n, y = s.q / 7n, h = M.modpow(4n, a, s.p), H = (u, w) => (M.modpow(4n, u, s.p) * M.modpow(h, w, s.p)) % s.p, z = M.trapdoor(s.q, a, x, y, 7n); assert.equal(H(x, y), H(...z)); assert.ok(z[0] !== x && z[1] !== y); }
  for (const [k, mean] of D.REPEATS) near(mean / Math.sqrt((Math.PI * Number(M.SIZES.find((s) => s.k === k).q)) / 2), 1, 0.08); const r = M.collisionRuns(10, 400); assert.equal(r.reduce((a, b) => a + b) / 400, D.REPEATS[0][1]);
  let ops = 0, n = 0; const rnd = M.rng(4); for (let i = 0; i < 4000; i++) { const x = 32768 + Math.floor(rnd() * 32768), y = Math.floor(rnd() * 65536), s = M.schedule(x, y, 16); ops += s.S + s.M + 1; n += 32; let a = 0, b = 0; s.cols.forEach((c) => { a = 2 * a + c.a; b = 2 * b + c.b; }); assert.deepEqual([a, b], [x, y]); assert.equal(s.S, 15); } near(ops / n, 0.875, 0.03); assert.deepEqual(M.alone(45), { S: 5, M: 3 });
});
/** Runs a view without a browser: controls hold values, stages accept every call. */
function fake(viz, width = 262) {
  const C = {}, share = {}, press = {}, hands = []; let draw, out, key = []; const used = new Set(), ctx = new Proxy({ font: '', measureText: (s) => ({ width: 0.54 * parseFloat(ctx.font.split(' ')[1]) * String(s).length }) }, { get: (t, k) => t[k] ?? (() => {}) });
  const clean = (s) => assert.ok(!/NaN|undefined|Infinity|null/.test(s), s), fin = (a) => a.forEach((q) => assert.ok(typeof q !== 'number' || Number.isFinite(q), 'mark ' + a));
  const stage = (o) => { const s = { width, height: o.height * 0.72, ctx, el: { style: {} }, handles: hands, canvas: { style: {}, addEventListener() {} }, X: (x) => { fin([x]); return x * 20; }, Y: (y) => { fin([y]); return y * 20; }, inv: (x, y) => [x / 20, y / 20], handle: (x, y, o) => { const h = { x, y, color: o.color, visible: true, set(a, b) { fin([a, b]); h.x = a; h.y = b; } }; hands.push(h); return h; }, raster(f) { for (let x = -1; x < 45; x++) for (let y = -1; y < 45; y++) f(x, y); } }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (...a) => { if (k === 'text' || k === 'textPx') clean(String(a[0])); if (k === 'textPx') assert.ok(a[2] <= s.height - 4 && a[1] >= 0 && a[1] + 0.54 * a[3].size * a[0].length <= width + 12, `${a[2]} of ${s.height}: ${a[0]}`); if (k === 'path') a[0].forEach((q) => q && fin(q)); fin(a); for (const q of a) if (q?.color) { used.add(q.color); if (typeof q.fill === 'string') used.add(q.fill); } }) }); };
  const c = (l, value, o = {}) => (C[l] = { value, o, el: {}, set(x) { this.value = x; } });
  viz({ color: () => '', ramp: (t, a) => { used.add(a); return [t, t, t]; }, stage, shareState: (k, o) => { share[k] = o; }, select: (l, opts, x) => Object.assign(c(l, x), { options: opts.map((q) => q.value) }), toggle: (l, x) => Object.assign(c(l, x), { options: [false, true] }), slider: (l, a, b, x, o) => { if (o.fmt) for (const q of [a, b, x]) clean(o.fmt(q)); return Object.assign(c(l, x, o), { min: a, max: b }); }, button: (l, f) => { press[l] = f; return { el: {} }; }, legend: (k) => { key = k; k.forEach((q) => clean(q[1])); }, render: (f) => { draw = f; }, readout: (f) => { out = f; } });
  const visible = (s) => s.replace(/\*\*/g, '');
  return { C, share, press, hands, legend: () => key, read: () => { used.clear(); draw(); hands.forEach((h) => h.visible && used.add(h.color)); const t = visible(out()); clean(t); assert.ok(t.length <= 290, `${t.length}: ${t}`); assert.ok(!/\b1 (steps|rounds|keys|generators|messages|squarings|multiplications)\b/.test(t), t); for (const [color, label] of key) assert.ok(used.has(color), `legend ${color} (${label}) not drawn: ${t}`); return t; } };
}
const ALL = [V.generatorsViz, V.problemsViz, V.subgroupViz, V.hashViz];
test('views: every choice, slider ends and buttons give finite marks, a short text and a true legend', () => {
  for (const viz of ALL) {
    const { C, read, press, share } = fake(viz), all = Object.values(C), first = all[0]; const sl = all.filter((c) => 'min' in c), sel = all.filter((c) => c.options && c !== first), base = all.map((c) => c.value), reset = () => all.forEach((c, i) => { if (c !== first) c.value = base[i]; });
    for (const o of first.options) { first.value = o; reset(); read(); for (const c of sel) for (const q of c.options) { c.value = q; read(); for (const e of sel) if (e !== c) { const was = e.value; for (const r of e.options) { e.value = r; read(); } e.value = was; } for (const s of sl) { const was = s.value; for (const x of [s.min, s.max]) { s.value = x; read(); } s.value = was; } c.value = base[all.indexOf(c)]; } for (const f of Object.values(press)) for (let i = 0; i < 4; i++) { f(); read(); } }
    for (const s of Object.values(share)) assert.ok(s.validate(s.get())); for (const s of Object.values(share)) assert.ok(!s.validate({ n: 0.5 }) && !s.validate(null));
  }
});
test('views: verdicts and the captions, in order', () => {
  const W = fake(V.generatorsViz), g = () => W.read(); assert.match(g(), /g = 2 has order 11.*22 = 11 · 2/); W.press['next element'](); W.C['multiply modulo'].value = 21; for (let i = 0; i < 12; i++) { W.press['next element'](); assert.match(g(), /no generator/); assert.ok(!/g is a generator/.test(g())); }
  W.C.show.value = 'test'; assert.match(g(), /70 of 210 elements pass; 48 are generators, so 22 are passed wrongly/); W.C['test the factor 5'].value = true; assert.match(g(), /56 of.*8 are passed/); W.C['test the factor 7'].value = true; assert.match(g(), /test is exact/); assert.ok(!W.legend().some((r) => r[0] === 'orange'));
  W.C.show.value = 'rare'; assert.match(g(), /= 1, so 2 is not a generator of the whole group. As \(p−1\)\/2 is prime and 2 ≠ 1, its order is \(p−1\)\/2/); W.C['base g in the 2048-bit group'].value = 11; assert.match(g(), /11 is a generator/); for (let a = 2; a < 11; a++) assert.equal(M.jacobi(a, D.P2048), 1); W.C['look at the prime p'].value = M.shares(3000).findIndex((s) => s.p === 2311); assert.match(g(), /480 generators in 2,310 elements, 20\.78%/);
  const P = fake(V.problemsViz), p = () => P.read(), h = P.C['a helper who']; assert.match(p(), /all three are open/); P.C['share of the exponents tried'].value = 100; assert.match(p(), /all three are answered/); P.C['share of the exponents tried'].value = 40; h.value = 'cdh'; assert.match(p(), /third falls too\. The first stays open/); h.value = 'ddh'; assert.match(p(), /settles the third only/); P.C.show.value = 'names'; assert.match(p(), /Prime order near 2²²⁴.*2⁻¹⁰⁶/); P.C.show.value = 'records'; assert.match(p(), /1 key, about 7\.0 days each/); P.C['keys attacked in one 512-bit group'].value = 6; assert.match(p(), /71 seconds/);
  const S = fake(V.subgroupViz), s = () => S.read(); assert.match(s(), /1\.00 − 0\.50 = advantage 0\.50/); S.press['play 200 rounds'](); assert.match(s(), /200 rounds played/); S.C['the observer'].value = 'alone'; assert.match(s(), /0\.75 − 0\.50 = advantage 0\.25/); S.C.group.value = 'squares'; assert.match(s(), /advantage 0\.00/); S.C.show.value = 'factor'; S.C['prime factor r of the order'].value = 0; s(); assert.ok(S.legend().some((q) => q[0] === 'blue')); S.C.show.value = 'code'; S.C['prime p of the code'].value = 7; assert.match(s(), /15 is not prime/); for (const i of [2, 6]) { S.C['prime p of the code'].value = i; assert.match(s(), /code fails/); }
  const H = fake(V.hashViz), r = () => H.read(); assert.match(r(), /no collision/); for (let i = 0; i < 22; i++) { H.press['next collision'](); assert.match(r(), /It gives log h = 9/); } H.C['let x₁ run past the group order'].value = true; H.press['the twin one order away'](); assert.deepEqual([H.hands[1].x, H.hands[1].y], [H.hands[0].x + 23, H.hands[0].y]); assert.match(r(), /tells nothing/); H.C.show.value = 'owner'; H.C['size of the group'].value = 0; assert.match(r(), /about 31 on average \(measured: 31\)/);
});
test('numbers quoted in the text', () => { for (const [n, ...q] of [['7.9', '70 elements pass and 22', '20.78%'], ['7.10', '1,019 secrets', '53, 233 and 1,019', '70 s'], ['7.12', '2¹¹³'], ['7.13', '0.875', '400 runs']]) for (const s of q) assert.ok(text(n).includes(s), `${n} ${s}`); });
