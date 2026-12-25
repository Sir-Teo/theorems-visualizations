import test from 'node:test'; import assert from 'node:assert/strict';
import * as M from '../content/law/ch01b.model.shared.js';
import part from '../content/law/ch01-b.js';

const text = JSON.stringify(part.items.map(({ viz, ...rest }) => rest)), near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} ${b}`);

test('1.5: 36 situations, matching words, and the sayings', () => {
  assert.equal(M.STATES.length, 36); const other = { duty: 'claim', claim: 'duty', privilege: 'no-right', 'no-right': 'privilege', power: 'liability', liability: 'power', immunity: 'disability', disability: 'immunity' }, seen = new Set();
  for (const s of M.STATES) { if (!s.leave) assert.equal(s.keep, 0); for (const r of M.board(s)) { assert.equal(other[r[1]], r[3]); seen.add(r[1]).add(r[3]); assert.ok(r[2]); } for (const m of M.moves(s)) assert.ok(M.STATES.some((t) => M.key(t) === M.key(m[3]))); }
  assert.equal(seen.size, 8);
  // independent recount, straight from the letters of the situation
  const count = (id) => { const q = M.SAYINGS.find((x) => x.id === id), n = { holds: 0, breaks: 0, silent: 0 }; for (const s of M.STATES) n[M.judge(q, s)]++; return [n.holds, n.breaks, n.silent]; };
  assert.deepEqual(count('let'), [9, 18, 9]); assert.deepEqual(count('back'), [18, 9, 9]); assert.deepEqual(count('free'), [12, 24, 0]); assert.equal(count('waive')[1], 0); assert.ok(count('owes')[1] > 0);
  const s = M.unkey('1220'), t = M.play(M.unkey('0002'), 'give'); assert.ok(!M.power(s, 'X')); assert.equal(M.play(s, 'take'), null); assert.ok(M.duty(t, 'X', 'in') && M.privilege(t, 'X', 'in'));
  // an offer alone creates no duty; the acceptance does
  const a = M.play(M.START, 'offer', 'gate'); assert.ok(!M.duty(a, 'X', 'open') && M.power(a, 'Y')); assert.ok(M.duty(M.play(a, 'accept', 'gate'), 'X', 'open'));
  assert.equal(M.SENTENCES.length, 8); for (const q of M.SENTENCES) assert.deepEqual(Object.keys(q.read), M.RELATIONS);
});
test('1.6: where claims stop, and who bears a debt', () => {
  const stops = (k, w) => Object.keys(M.HOLDERS).filter((h) => M.claim(h, k, w).stop < 3); assert.deepEqual(stops('sue', 'here'), []); assert.deepEqual(stops('sue', 'gone'), ['river']); assert.deepEqual(stops('owe', 'here'), ['nature']); assert.deepEqual(stops('owe', 'gone'), ['river', 'nature']);
  for (const day of [-30, -1, 0, 30]) for (const agreed of [false, true]) for (const debt of [1, 60, 100]) for (const assets of [0, 25, 100]) for (const unpaid of [0, 10, 50]) { const r = M.bears({ day, agreed, debt, assets, unpaid }); near(r.company + r.members + r.founder + r.creditor, debt); if (day >= 0) assert.equal(r.founder, 0); assert.ok(r.members <= unpaid); }
  assert.deepEqual(M.bears({ day: 0, debt: 60, assets: 25, unpaid: 10 }), { bound: 'company', company: 25, members: 10, founder: 0, creditor: 25 });
});
test('1.7: coding, claims, ranks and silence', () => {
  const C = M.CODING; assert.equal(M.CLAIMS.revenge.test(C.eye)[0], 'against'); assert.equal(M.CLAIMS.rank.test(C.tooth)[0], 'against'); assert.equal(M.CLAIMS.all.test(C.limb)[0], 'against'); assert.match(M.CLAIMS.all.test(C.limb)[1], /of Gortyn$/);
  const e = (o) => ({ ur: ['', ''], ham: ['', ''], tables: ['', ''], gortyn: ['', ''], ...o }); assert.equal(M.CLAIMS.revenge.test(e({ ur: ['like', ''], ham: ['money', ''] }))[0], 'fits'); assert.equal(M.CLAIMS.revenge.test(e({}))[0], 'few'); assert.equal(M.CLAIMS.revenge.test(e({ tables: ['money', ''], gortyn: ['like', ''] }))[0], 'fits');
  assert.equal(M.babylon('eye', 'high', 'common').shekels, 60); assert.equal(M.babylon('tooth', 'high', 'common').shekels, 20); assert.equal(M.babylon('eye', 'high', 'slave', 120).shekels, 60); assert.equal(M.babylon('blow', 'common', 'high').section, 202); assert.equal(M.babylon('blow', 'high', 'common').kind, 'none');
  near(M.silence(300, 0.01), 0.049, 0.0005); near(M.silence(300, 0.001), 0.741, 0.0005); near(M.silence(1000, 0.01), 0, 1e-4); near(M.silence(1000, 0.001), 0.368, 0.001);
  const binom = (n, k) => { let b = 1; for (let i = 1; i <= k; i++) b = (b * (n - k + i)) / i; return b; }; for (const [n, r, k] of [[10, 0.1, 5], [200, 0.02, 3], [50, 0.05, 1]]) { let s = 0; for (let j = 0; j <= k; j++) s += binom(n, j) * r ** j * (1 - r) ** (n - j); near(M.silence(n, r, k), s, 1e-9); } near(M.silence(1000, M.rateLimit(1000, 2), 2), 0.05, 1e-6);
});
test('1.8: four countries, whose law, and the limit', () => {
  const base = { drunk: false, careless: true, death: false, passenger: true, city: false, coach: false }, moved = (country, f, g) => { const a = M.branches({ country, ...base, ...f }), b = M.branches({ country, ...base, ...g }); return M.LANES.filter((l) => a[l].text !== b[l].text || a[l].status !== b[l].status); };
  for (const c of Object.keys(M.COUNTRIES)) { assert.deepEqual(moved(c, {}, { drunk: true }), c === 'NZ' ? [] : ['crime']); for (let i = 0; i < 64; i++) { const f = { country: c, drunk: !!(i & 1), careless: !!(i & 2), death: !!(i & 4), passenger: !!(i & 8), city: !!(i & 16), coach: !!(i & 32) }, b = M.branches(f); for (const l of M.LANES) assert.ok(b[l]?.text && b[l].who, `${c} ${l}`); if (!f.city) assert.equal(b.public.status, 'closed'); if (!f.passenger) assert.equal(b.ticket.status, 'closed'); if (c === 'DE' || c === 'IN') assert.equal(b.injury.status, 'open'); if (c === 'NZ') assert.equal(b.injury.status, 'scheme'); } }
  assert.match(M.branches({ country: 'GB', ...base, drunk: true, death: true }).crime.text, /3A/); assert.match(M.branches({ country: 'GB', ...base, drunk: true, death: true, careless: false }).crime.text, /not made out/);
  assert.equal(M.romeTwo({ damage: 'B', liable: 'A', injured: 'C' }).law, 'B'); assert.equal(M.romeTwo({ damage: 'B', liable: 'C', injured: 'C' }).law, 'C'); assert.deepEqual([M.romeTwo({ damage: 'B', liable: 'C', injured: 'C', closer: 'A' })].map((z) => [z.law, z.by])[0], ['A', 3]); assert.equal(M.romeTwo({ damage: 'B', liable: 'A', injured: 'C', closer: 'B' }).by, 1);
  assert.deepEqual([8, 9, 20, 40].map((on) => M.cap({ on, off: 0, each: 0 }).limit.toFixed(1)), ['5.0', '5.6', '12.2', '24.2']); for (const on of [0, 4, 8, 9, 60]) for (const off of [0, 2, 20]) for (const each of [0.05, 0.6, 2]) { const z = M.cap({ on, off, each }); near(z.total * z.share, Math.min(z.total, z.limit), 1e-9); near(z.missing, z.total - z.total * z.share, 1e-9); }
  assert.equal(M.cap({ on: 4, off: 2, each: 0.8 }).missing, 0); assert.ok(M.cap({ on: 5, off: 2, each: 0.8 }).missing > 0);
});
test('text: quoted numbers and typography', () => {
  for (const s of ['30 shekels', '60 shekels', '15 to 1', '275 to 300', '36 situations', '€800,000', '€600,000']) assert.ok(text.includes(s), s); assert.ok(!/[a-z]'[a-z]/.test(text)); assert.equal(30 / 2, 15);
  for (const i of part.items) { const n = i.statement.replace(/\$\$[\s\S]*?\$\$/g, '').split(/\s+/).length; assert.ok(n >= 55 && n <= 165, `${i.num} ${n}`); }
});

/** A page without a browser: runs all drawing code with a counting canvas and lets the test read the text. */
function page(viz) {
  const ctl = {}, shared = {}; let draw, read, legend; const put = (label, c) => { let k = label; while (ctl[k]) k += "'"; return (ctl[k] = c); }, make = (label, value, o = {}) => put(label, { value, el: {}, ...o, set(x, q) { this.value = x; if (q?.fire) this.onChange?.(x); } });
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: 7 * s.length }) : k in t ? t[k] : () => {}), set: (t, k, x) => { t[k] = x; return true; } });
  const stage = (o) => { const s = { o, W: 285, H: 300, ctx, el: { style: {} }, canvas: { style: {}, addEventListener() {} }, bounds: { x: o.x, y: o.y }, click: null, X: (x) => 100 * x, Y: (y) => 300 - 100 * y, end() {}, begin() {}, resize() { s.H = Math.min(900, Math.round(s.W * s.o.aspect)); }, onClick(f) { s.click = f; }, setTitle(t) { assert.ok(t); }, setView(x, y) { assert.ok(x[1] > x[0] && y[1] > y[0]); s.bounds = { x, y }; }, handle: (x, y) => { const h = { x, y, set(a, b) { h.x = a; h.y = b; } }; return h; }, textPx(t, x, y) { assert.ok(typeof t === 'string' && !/undefined|NaN/.test(t) && Number.isFinite(x) && Number.isFinite(y), t); assert.ok(y > -1 && y <= 905, `${t} ${y}`); }, dot(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); assert.ok(x >= s.bounds.x[0] - 1e-9 && x <= s.bounds.x[1] + 1e-9 && y >= s.bounds.y[0] - 1e-9 && y <= s.bounds.y[1] + 1e-9, `${o.title} ${x} ${y}`); }, fn(f) { for (let i = 0; i <= 20; i++) assert.ok(Number.isFinite(f(s.bounds.x[0] + (i / 20) * (s.bounds.x[1] - s.bounds.x[0])))); } }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : () => t), set: (t, k, x) => { t[k] = x; return true; } }); };
  viz({ stage, select: (l, opts, x, o = {}) => { const z = make(l, x, o); z.opts = opts.map((q) => q.value ?? q); return z; }, slider: (l, a, b, x, o = {}) => make(l, x, { a, b, ...o }), toggle: (l, x, o = {}) => make(l, x, o), button: (l, f) => put(l, { press: f, el: {} }), shareState(k, a) { shared[k] = a; }, legend: (l) => { legend = l; }, render: (f) => { draw = f; }, readout: (f) => { read = f; }, invalidate() {}, color: () => '#000' });
  const out = () => { draw(); const s = read(); assert.ok(s && !/NaN|undefined|Infinity|null|\[object/.test(s), s); const plain = s.replace(/\*\*/g, ''); assert.ok(plain.length <= 330 && s.split('\n').length <= 3, `${plain.length}: ${s}`); assert.ok(legend.length && legend.every(([c, l]) => c && l)); return plain; };
  return { ctl, shared, out, legend: () => legend, press: (l) => { ctl[l].press(); return out(); }, set: (o) => { for (const [k, x] of Object.entries(o)) { assert.ok(ctl[k], k); ctl[k].value = x; ctl[k].onChange?.(x); } return out(); } };
}
const [rel, per, cod, cra] = part.items.map((i) => i.viz);
test('1.8: a field whose statute was not read never says open or closed', () => {
  for (let i = 0; i < 64; i++) assert.equal(M.branches({ country: 'NZ', drunk: !!(i & 1), careless: !!(i & 2), death: !!(i & 4), passenger: !!(i & 8), city: !!(i & 16), coach: !!(i & 32) }).crime.status, 'unread');
});
test('1.5 page: the caption, in order', () => {
  const p = page(rel), A = 'a promise of X'; assert.match(p.out(), /Y must stay off/); assert.match(p.press('X gives leave'), /2 lines.*\n.*X may lock the gate/s); assert.match(p.press('X offers it'), /1 line of the board changes/); assert.match(p.press('Y accepts'), /Y accepts, and X is bound\. 2 lines/); p.set({ [A]: 'keep' }); p.press('X offers it'); assert.match(p.press('Y accepts'), /2 lines/); assert.ok(p.ctl['X takes the leave back'].el.hidden); p.set({ [A]: 'go' }); p.press('X offers it'); assert.match(p.press('Y accepts'), /a privilege beside a duty/);
  for (const s of M.SAYINGS) { const t = p.set({ show: 'saying', saying: s.id }); assert.match(t, /36/); if (s.id !== 'waive') assert.match(p.press('Show a case that breaks it'), /it breaks\./); for (let i = 0; i < 36; i++) p.press('Next situation'); }
  p.set({ show: 'words' }); for (let i = 1; i <= 8; i++) for (const r of ['-', ...M.RELATIONS]) p.set({ sentence: i, 'read “right” as': r }); assert.match(p.out(), /All eight/);
  for (const [, a] of Object.entries(p.shared)) { const x = a.get(); assert.ok(a.validate(x)); a.set(x); assert.deepEqual(a.get(), x); } assert.ok(!p.shared.situation.validate(['0020', '0000', '']));
});
test('1.6 page', () => {
  const p = page(per); for (const h of Object.keys(M.HOLDERS)) for (const k of ['sue', 'owe']) for (const w of ['here', 'gone']) { const t = p.set({ holder: h, 'the case': k, 'its usual voice': w }); if (h === 'river' && w === 'gone') assert.match(t, /stops at the second question/); if (h === 'nature' && k === 'owe') assert.match(t, /first question/); }
  p.set({ show: 'birth' }); assert.match(p.out(), /10 days before.*\nThe founder/s); assert.match(p.set({ 'day of the contract': 0 }), /pays £25,000; members add £10,000\. The seller loses £25,000/); for (const d of [-30, -1, 0, 1, 30]) for (const x of [1, 100]) for (const a of [0, 100]) for (const u of [0, 50]) for (const g of [true, false]) p.set({ 'day of the contract': d, 'price of the contract': x, 'what the company owns': a, 'still unpaid on the shares': u, 'the two agreed that the founder is not bound': g });
});
test('1.7 page', () => {
  const p = page(cod); assert.match(p.out(), /not tested yet/); for (const i of M.INJURIES) { p.set({ injury: i }); assert.match(p.press('Fill in our coding'), /contradicted.*8 of 8/s); } for (const c of Object.keys(M.CLAIMS)) p.set({ 'test the claim': c }); p.set({ 'the offender': 'like' }); assert.match(p.out(), /7 of 8/); assert.match(p.press('Clear all codes'), /Nothing coded/);
  p.set({ show: 'rank' }); assert.match(p.out(), /60 shekels of silver \(section 198\)/); for (const h of Object.keys(M.HARMS)) for (const a of Object.keys(M.RANKS)) for (const b of Object.keys(M.RANKS)) for (const c of [5, 20, 150]) p.set({ 'the harm': h, 'who did it': a, 'who was hurt': b, 'price of the slave (shekels, assumed)': c });
  p.set({ show: 'use' }); for (const n of [10, 1000, 10000]) for (const r of [0.01, 0.1, 1, 10]) for (const k of [0, 1, 5]) { const t = p.set({ 'records searched': n, 'records that would cite a law in force': r, 'clear citations found': k }); assert.equal(/no surprise/.test(t), M.silence(n, r / 100, k) >= 0.05); } for (let i = 0; i < 6; i++) for (const m of ['for', 'against', 'neither']) p.set({ 'piece of evidence': String(i), 'it speaks': m }); assert.match(p.out(), /6 of 6/); for (const a of Object.values(p.shared)) assert.ok(a.validate(a.get()));
});
test('1.8 page: the caption, in order', () => {
  const p = page(cra); assert.match(p.out(), /Great Britain: clearly open: punishment, money for the injury, the ticket/); assert.match(p.set({ 'the driver was drunk': true }), /changed: punishment\. Unchanged/); assert.match(p.set({ 'the driver drove carelessly': false }), /changed: punishment, money for the injury, the ticket/); assert.match(p.set({ country: 'DE' }), /clearly open: punishment, money for the injury/); p.set({ country: 'NZ' });
  for (const c of Object.keys(M.COUNTRIES)) for (const a of [true, false]) for (const b of [true, false]) for (const d of ['injury', 'death']) for (const s of ['in', 'out']) for (const o of ['firm', 'city']) for (const t of ['town', 'coach']) p.set({ country: c, 'the driver was drunk': a, 'the driver drove carelessly': b, 'the victim': d, 'the victim was': s, 'the bus belongs to': o, 'the trip': t }); const st = p.shared['facts before']; assert.ok(st.validate(st.get()) && st.validate('') && !st.validate('{'));
  p.set({ show: 'border' }); assert.match(p.out(), /law of B, by the place of the harm/); assert.match(p.set({ 'the driver makes the mistake in': 'C' }), /law of B/); assert.match(p.set({ 'home of the bus firm': 'C' }), /law of C, by the shared home/); assert.match(p.set({ 'a manifestly closer link': 'A' }), /law of A, by the closer link/);
  p.set({ show: 'cap' }); assert.match(p.out(), /claims of €17\.60 million, limit €12\.20 million.*69\.3%.*€5\.40 million/s); assert.match(p.set({ 'passengers hurt': 4 }), /in full/); for (const a of [0, 1, 8, 9, 60]) for (const b of [0, 1, 20]) for (const e of [0.05, 0.6, 2]) for (const r of [true, false]) p.set({ 'passengers hurt': a, 'other people hurt': b, 'average claim of each person': e, 'the bus was driving itself': r });
});
test('readouts and clauses after review', () => {
  // 1.8, Great Britain: s 2C for a badly hurt victim, s 2B or 3A for a death; the refs and links name it
  const gb = (o) => M.branches({ country: 'GB', drunk: false, careless: true, death: false, passenger: true, city: false, coach: false, ...o }).crime.text;
  assert.match(gb({}), /^Causing serious injury by careless driving \(s 2C\)\.$/); assert.match(gb({ drunk: true }), /s 5.*s 2C/); assert.match(gb({ death: true }), /s 2B/); assert.match(gb({ drunk: true, death: true }), /s 3A/); assert.ok(!/2C/.test(gb({ careless: false, drunk: true }))); assert.match(text, /section\/2C/);
  // 1.6: the number of missing answers, in all 20 states
  const p = page(per); let two = 0; for (const h of Object.keys(M.HOLDERS)) for (const k of ['sue', 'owe']) for (const w of ['here', 'gone']) { const q = M.claim(h, k, w), open = q.gates.filter((g) => g[0] === 'open').length, t = p.set({ holder: h, 'the case': k, 'its usual voice': w }); assert.equal(/one answer is missing/.test(t), q.stop === 3 && open === 1, t); assert.equal(/two answers are missing/.test(t), q.stop === 3 && open === 2, t); assert.ok(open < 3); two += open === 2; } assert.equal(two, 3);
  assert.match(p.set({ show: 'birth', 'the two agreed that the founder is not bound': true }), /Nobody is bound.*goods are delivered/); assert.match(text, /seller has already delivered/);
  // 1.5: “both ends” only for lines whose end words changed
  for (const s of M.STATES) for (const m of M.moves(s)) { const a = M.board(s), b = M.board(m[3]); b.forEach((r, i) => assert.equal(r[1] !== a[i][1], r[3] !== a[i][3])); }
  const r = page(rel); assert.match(r.press('X gives leave'), /2 lines of the board change, one of them at both ends\./); assert.match(r.press('X offers it'), /1 line of the board changes, at both ends at once/); assert.match(r.press('Y accepts'), /2 lines of the board change, one of them/);
});
