import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/media/ch01b.model.shared.js';
import { ACP, ROLLS } from '../content/media/ch01b.data.shared.js';
import chapter from '../content/media/ch01-b.js';
import syllabus from '../content/media/syllabus.js';

const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`), item = (n) => chapter.items.find((x) => x.num === n), sum = (a) => a.reduce((x, y) => x + y, 0);
/** Run a view without a browser: controls keep values, drawing is swallowed, numbers must be finite. */
function mount(viz, width = 600) {
  const C = {}, B = {}, share = {}, legends = []; let draw, read;
  const stage = (o) => { const base = { o, W: width, H: 330, handles: [], canvas: null, title: o.title, el: { style: {} }, X: (x) => x, Y: (y) => y, handle: (x, y) => ({ x, y, visible: true, set(a, b) { this.x = a; this.y = b; } }), ctx: new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 7 }) : (...a) => a.forEach((z) => typeof z === 'number' && assert.ok(Number.isFinite(z)))), set: () => true }) }; const p = new Proxy(base, { get: (t, k) => (k in t || typeof k === 'symbol' ? t[k] : (...a) => { if (base.el.style.display === 'none') assert.fail(`draws ${String(k)} on a hidden stage`); a.flat(3).forEach((z) => { if (typeof z === 'number') assert.ok(Number.isFinite(z), String(k)); if (typeof z === 'string') assert.ok(!/NaN|undefined|Infinity/.test(z), z); }); return p; }) }); return p; };
  const v = { stage, color: (c) => c, invalidate() {}, legend: (r) => legends.push(r), render: (f) => { draw = f; }, readout: (f) => { read = f; }, shareState: (k, o) => { share[k] = o; }, soundButton: () => ({ el: {} }), button: (l, f) => (B[l] = f, { el: {} }), toggle: (l, value) => (C[l] = { value, el: {} }),
    slider: (l, min, max, value, o = {}) => (C[l] = { value, min, max, el: {}, set(x) { this.value = x; o.onChange?.(x); } }), select: (l, opts, value, o = {}) => (C[l] = { value, opts, el: {}, set(x) { this.value = x; o.onChange?.(x); } }) };
  viz(v);
  const at = () => { draw(); const r = read(); assert.ok(r.length > 30 && r.length <= 330 && !/NaN|undefined|Infinity|null/.test(r), `${r.length}: ${r}`); assert.ok(!/\b1 (openings|beats|words|meanings|links|days|licences|later licences)\b/.test(r), r); return r; };
  at(); return { C, B, at, share, legends };
}

test('frozen fields, planned prerequisites, typographic quotes', () => {
  const plan = Object.fromEntries(syllabus.chapters.find((c) => c.n === 1).items.map((x) => [x.num, x]));
  for (const x of chapter.items) { const p = plan[x.num]; assert.equal(x.kind, p.kind); assert.equal(x.name, p.name); for (const d of p.deps) assert.ok(x.deps.includes(d)); for (const k of ['statement', 'idea', 'caption', 'scope']) assert.ok(!/["']/.test(x[k].replace(/\$[^$]*\$/g, '')), `${x.num} ${k}`); }
});

test('1.5 law: average number of rivals over many targets and lists, equal and unequal tones, rhythm', () => {
  for (const [p, rh, n] of [[0.5, false, 6], [0.8, false, 8], [0.5, true, 2]]) { let s = 0; const V = 1024, K = 300; for (let t = 0; t < K; t++) { const o = M.dropOut(t, V, p, rh); s += o.reduce((a, x) => a + (x > n ? 1 : 0), 0) - 1; } near(s / K / M.rivals(V, n, p, rh), 1, 0.12); }
  near(M.rivals(1024, 8, 0.5), 4, 0.01); near(M.rivals(1024, 10, 0.5), 1, 0.01); near(M.rivals(1024, 12, 0.5), 0.25, 0.01);
});
test('1.5 noise: exact formula against a simulated listener; repetition has a ceiling, new beats have not', () => {
  const V = 256, n = 6, k = 3, e = 0.12, r = M.rng(3); let a = 0, b = 0; const T = 6000;
  const bits = (m) => Array.from({ length: m }, () => (r() < 0.5 ? 0 : 1)), hear = (w) => w.map((x) => (r() < e ? 1 - x : x)), best = (list, heard) => { let lo = 1e9, ties = 0, first = false; list.forEach((w, i) => { let d = 0; for (let j = 0; j < heard.length; j++) d += heard[j] !== w[j % w.length]; if (d < lo) { lo = d; ties = 1; first = i === 0; } else if (d === lo) ties++; }); return first ? 1 / ties : 0; };
  for (let t = 0; t < T; t++) { const L1 = Array.from({ length: V }, () => bits(n)); a += best(L1, hear(Array.from({ length: k }, () => L1[0]).flat())); const L2 = Array.from({ length: V }, () => bits(n * k)); b += best(L2, hear(L2[0])); }
  near(a / T, M.repeated(n, k, V)(e), 0.015); near(b / T, M.newBeats(n * k, e, V), 0.02);
  for (const m of [4, 8, 12]) for (let q = 1; q <= 4; q++) { const f = M.repeated(m, q, 1024), cap = M.newBeats(m, 0, 1024); near(f(0), cap, 1e-9); near(cap, (1 - (1 - 2 ** -m) ** 1024) / (1024 * 2 ** -m), 1e-9); for (const x of [0.01, 0.1, 0.3]) { assert.ok(f(x) <= cap + 1e-12); assert.ok(f(x) <= M.newBeats(m * q, x, 1024) + 1e-9); } }
});
test('1.5 captions: eight words', () => {
  const m = mount(item('1.5').viz), c = m.C; assert.match(m.at(), /4 words fit/); c.as.value = 'thrice'; assert.match(m.at(), /4 words fit/); c.as.value = 'stock'; assert.match(m.at(), /Only \*\*manioc\*\* fits/);
  for (const w of ['above', 'forest']) { c['drum the word'].value = w; assert.match(m.at(), /2 words fit: \*\*above, forest/); } c['drum the word'].value = 'manioc'; c['the listener rules out food'].value = true; assert.match(m.at(), /ruled out the true word/);
  for (const w of M.WORDS) for (const f of ['bare', 'thrice', 'stock']) for (const h of [true, false]) { c['drum the word'].value = w.id; c.as.value = f; c['the listener rules out food'].value = h; m.at(); }
  for (const a of M.WORDS) for (const b of M.WORDS) if (a !== b && a.stock && b.stock) { const s = M.common(a.stock, b.stock); assert.ok(s < Math.min(a.stock.length, b.stock.length)); }
  for (const w of M.WORDS) if (w.stock) assert.ok(w.stock.length <= 13);
});
test('1.5 list and noise: ends of all sliders', () => {
  const m = mount(item('1.5').viz), c = m.C; c.show.value = 'list'; for (const k of [1, 5, 10]) for (const n of [0, 1, 24]) for (const p of [50, 90]) for (const t of ['tone', 'rhythm']) for (const w of [1, 20]) { c['meanings on the list'].value = k; c['beats heard'].value = n; c['share of low beats (%)'].value = p; c['the drum carries'].value = t; c['phrase number'].value = w; m.at(); }
  c.show.value = 'noise'; for (const k of [1, 10]) for (const n of [4, 12]) for (const q of [1, 4]) for (const e of [0, 10, 30]) { c['meanings on the list'].value = k; c['beats in the phrase'].value = n; c['times drummed'].value = q; c['beats misheard (%)'].value = e; const r = m.at(); assert.ok(!/(above|below|about) (over|under)/.test(r), r); const cap = r.match(/never above ([\d.]+)%/); assert.equal(!!cap, q > 1, r); if (cap && Number(cap[1]) > 99.9) assert.ok(Number(cap[1]) < 100 && Number(cap[1]) >= 100 * M.newBeats(n, 0, 2 ** k), r); }
});

test('1.6 law: closed form without limit, fixed point, refinement, simulation', () => {
  const closed = (L, r, t) => { const a = 1 / L, b = r / L; if (r === 1) return (a * t) / (1 + a * t); const E = Math.exp((b - a) * t); return (a * (E - 1)) / (b * E - a); };
  for (const [L, r] of [[150, 0], [150, 1], [150, 2], [20, 0.5], [60, 1.5], [500, 3]]) near(M.unknown({ life: L, copies: r, g: 0 }), closed(L, r, 1000), 2e-4);
  for (const r of [1.5, 2, 3]) near((1 + r) * (1 / r), 1 + r * (1 / r) ** 2, 1e-12);
  for (const q of [{ life: 100, copies: 1.5, keeps: 40, dug: 20, stop: 500 }, { life: 150, copies: 2, keeps: 0, dug: 5, stop: 1000 }, { life: 20, copies: 0, keeps: 50, dug: 5, stop: 1000 }, { life: 300, copies: 3, keeps: 10, dug: 50, stop: 250 }]) { const f = M.fate(q), r = M.rng(9); let a = 0, b = 0; const n = 4000; for (let i = 0; i < n; i++) { const t = M.oneText(q, r); a += t.n > 0; b += t.n > 0 || t.finds.length > 0; assert.equal(t.path.at(-1)[1], t.n); assert.ok(t.path.every(([, k]) => k >= 0 && k <= M.CAP)); } near(a / n, f.copies, 0.03); near(b / n, f.known, 0.03); }
});
test('1.6 captions and ends', () => {
  const m = mount(item('1.6').viz), c = m.C, H = { ...M.SURFACES.palm, ...M.JOBS.holy, dug: 5 }; near(M.fate(H).copies, 0.5, 0.01); assert.ok(M.fate(H).object < 0.002); assert.ok(M.fate({ ...H, stop: 500 }).known < 0.35);
  c['write on'].set('birch'); c.a.set('letter'); assert.equal(c['a copy lasts in use, on average (years)'].value, 20); m.at(); const f = M.fate({ ...M.SURFACES.birch, ...M.JOBS.letter, dug: 5 }); assert.ok(f.copies < 1e-12); near(f.known, 0.025, 1e-6);
  const holy = Object.values(M.SURFACES).map((s) => M.fate({ ...s, ...M.JOBS.holy, dug: 5 }).known); assert.ok(Math.max(...holy) - Math.min(...holy) < 0.04, String(holy));
  const K = ['a copy lasts in use, on average (years)', 'new copies made from each copy in its life', 'copying stops', 'lost pieces that the ground keeps (%)', 'part of the ground dug up by now (%)']; for (let b = 0; b < 32; b++) { K.forEach((k, i) => { c[k].value = b & (1 << i) ? c[k].max : c[k].min; }); m.at(); }
  c.show.value = 'finds'; for (const a of [1, 50, 100]) for (const b of [1, 5, 100]) for (const x of [1, 8, 8.5, 30]) { c['sheets the ground kept (%)'].value = a; c['ground dug up (%)'].value = b; c['a sheet’s chance elsewhere is smaller by the factor'].value = x; m.at(); } near(678 / 84, 8.07, 0.01); assert.equal(M.written(100, 100), 1237);
});

test('1.7 race: means of the statement, halving needs at most six, own hunt', () => {
  for (const [task, order] of [['asked', true], ['asked', false], ['sorted', true]]) for (const back of [true, false]) { const o = { L: 7, task, order, back }; let s = 0; for (let i = 1; i <= 4000; i++) s += M.race({ ...o, list: M.passages(i) }).metres; near(s / 4000, M.meanMetres(o), 0.35); }
  near(M.meanMetres({ L: 7, task: 'asked', order: true }), 12.83, 0.01); let most = 0; for (let x = 1; x <= 63; x++) { const t = M.halving(x); assert.equal(t.at(-1)[0], x); most = Math.max(most, t.length); } assert.equal(most, 6);
  const m = mount(item('1.7').viz), c = m.C; for (const t of ['asked', 'sorted', 'through']) for (const L of [2, 12]) for (const p of [0.05, 2]) for (const o of [true, false]) for (const b of [true, false]) { c.task.value = t; c['length of the roll (m)'].value = L; c['one opening takes as long as winding (m)'].value = p; c['the reader can tell before from after'].value = o; c['wind the roll back at the end'].value = b; m.at(); }
  for (let i = 0; i < 200; i++) { m.B['other passages'](); c.task.value = i % 2 ? 'asked' : 'sorted'; c['the reader can tell before from after'].value = i % 3 > 0; m.at(); }
  c.task.value = 'hunt'; const s = m.share.passages, target = M.passages(s.get().deal)[0]; m.at(); let n = 0; for (const [x] of M.halving(target)) { c['look at opening'].value = x; m.B['look there'](); n++; assert.equal(/Found/.test(m.at()), x === target); } assert.ok(n <= 6); m.B['look there'](); assert.equal(s.get().tries.length, n); const d = JSON.parse(JSON.stringify(s.get())), r = m.at(); m.B['other passages'](); s.set(d); assert.ok(s.validate(d)); assert.equal(m.at(), r); assert.ok(!s.validate({ deal: 1, tries: [64] }));
  m.B['other passages'](); for (let i = 0; i < 100; i++) { c['look at opening'].value = 1 + (i % 2); m.B['look there'](); m.at(); } assert.ok(s.validate(s.get()));
});
test('1.7 price and habit: numbers of the text', () => {
  const p = M.price({ front: 55, page: 55, mat: 40, extra: 10 }); near(p.total, 90, 1e-9); near(p.need, 0.5, 1e-12); near(M.price({ front: 55, page: 55, mat: 20, extra: 10 }).total, 100, 1e-9);
  [[2, 0.03], [3, 0.22], [4, 0.8]].forEach(([c, x]) => near(M.codexShare(c), x, 0.006)); near(100 * (M.codexShare(3) - M.predict(3, 1, 0)), 13, 0.3); near(M.othersNeeded(3, 1), 0.144, 0.001); near(M.othersNeeded(4, 1), 0.627, 0.001); assert.ok(M.christian(2) < 0.01);
  for (const c of [2, 3, 4, 5, 6]) near(M.predict(c, 1, M.othersNeeded(c, 1)), M.codexShare(c), 1e-12); assert.equal(ROLLS.century.length, ROLLS.rolls.length);
  const m = mount(item('1.7').viz), c = m.C; c['test the reason'].value = 'price'; assert.match(m.at(), /cheaper by 10\.0/); for (const a of [40, 70]) for (const b of [30, 80]) for (const e of [0, 100]) for (const x of [0, 50]) { c['part of the roll’s front that is written (%)'].value = a; c['part of the codex pages that is written (%)'].value = b; c['papyrus in the price of a roll (%)'].value = e; c['extra work on a codex (% of a roll’s price)'].value = x; m.at(); }
  c['test the reason'].value = 'habit'; assert.match(m.at(), /13 points too few/); c['all other books made as codices (%)'].value = 14; assert.match(m.at(), /it fits here/); for (let q = 2; q <= 6; q++) for (const a of [0, 100]) for (const b of [0, 100]) { c['century CE'].value = q; c['Christian books made as codices (%)'].value = a; c['all other books made as codices (%)'].value = b; m.at(); }
});

test('1.8 chain: sound set, loss, slip, captions', () => {
  const R = M.readChain(M.CERTS); assert.ok(R.links.every((l) => l.state === 'ok')); assert.deepEqual(M.chainTo(R.from, 11).map((i) => M.PEOPLE[i].name), ['the author', 'Zaynab', 'Maryam', 'Ahmad', 'Layla']);
  const with1 = (i, o) => M.readChain(M.CERTS.map((c, j) => (j === i ? { ...c, ...o } : c))); assert.deepEqual(with1(3, { lost: true }).links.filter((l) => l.state === 'hangs').map((l) => l.cert), [6, 7]); assert.ok(with1(3, { year: 1245 }).links.some((l) => l.state === 'dead')); const s = with1(M.SLIP.i, { year: M.SLIP.year }).links.filter((l) => l.state !== 'ok'); assert.ok(s.every((l) => l.cert === 2 && l.state === 'dead') || s.some((l) => l.state === 'dead'));
  const m = mount(item('1.8').viz), c = m.C; assert.match(m.at(), /Zaynab \(aged 75\) teaches Maryam \(aged 6\).*Possible/); c['move its date (years)'].value = 30; assert.match(m.at(), /Impossible: the teacher was dead/);
  c.certificate.set(2); assert.equal(c['move its date (years)'].value, 0); for (const w of ['sound', 'slip']) for (const k of ['on', 'off']) for (let i = 1; i <= 8; i++) for (const d of [-80, -20, 0, 30, 80]) for (const l of ['kept', 'lost']) { c['certificates (invented)'].value = w; c.marks.value = k; c.certificate.value = i; c['move its date (years)'].value = d; c['this certificate is'].value = l; const r = m.at(); if (k === 'off') assert.ok(!/mpossible/.test(r)); }
  c['certificates (invented)'].set('slip'); c.marks.value = 'on'; c.certificate.set(3); assert.match(m.at(), /teacher was dead/); c['move its date (years)'].value = -20; assert.match(m.at(), /\*\*Possible/);
  assert.equal(M.linksFor(500, 75), 7); assert.equal(M.linksFor(500, 30), 17);
});
test('1.8 calendar: epoch, known dates, month lengths, misread years', () => {
  assert.deepEqual(M.julian(M.jdn(1, 1, 1)), { day: 16, month: 7, year: 622 }); assert.equal(M.DAYS[M.weekdayOf(M.jdn(1, 1, 1))], 'Friday');
  // 1 January 2000 (Gregorian) = JD 2451545, a Saturday = 24 Ramadan 1420 by the civil table
  assert.equal(M.jdn(1420, 9, 24), 2451545); assert.equal(M.DAYS[M.weekdayOf(2451545)], 'Saturday');
  for (let y = 540; y < 765; y++) for (let k = 1; k <= 12; k++) assert.equal((k < 12 ? M.jdn(y, k + 1, 1) : M.jdn(y + 1, 1, 1)) - M.jdn(y, k, 1), M.monthLength(y, k));
  const w = M.weekdayOf(M.jdn(600, 7, 17)); assert.equal(w, 6); for (const k of [3, 5, 8]) assert.ok(Math.abs(M.offBy(w, 600 + k, 7, 17)) <= 1); assert.ok(Math.abs(M.offBy(w, 601, 7, 17)) > 1);
  const n = sum(ACP.weekday); assert.equal(n, 2865); near(ACP.weekday[3] / n, 0.535, 5e-4); near((ACP.weekday[2] + ACP.weekday[3] + ACP.weekday[4]) / n, 0.887, 5e-4);
  const m = mount(item('1.8').viz), c = m.C; c.show.value = 'day'; assert.match(m.at(), /the same day/); for (const y of [550, 750]) for (let mo = 1; mo <= 12; mo++) for (const d of [1, 30]) for (const s of [-10, 0, 1, 10]) { c['year AH'].value = y; c.month.value = mo; c.day.value = d; c['year misread by'].value = s; m.at(); assert.ok(c.day.value <= M.monthLength(y, mo)); }
});
test('1.8 counts close', () => {
  const S = ACP.size; assert.equal(sum(S.map((r) => r[2])), ACP.lists); assert.equal(sum(S.map((r) => r[3])), ACP.listeners); assert.equal(sum(S.map((r) => r[4])), ACP.womenListeners); assert.equal(sum(S.map((r) => r[5])), ACP.listsWithWoman); const { woman, other } = ACP.byTeacher; [ACP.lists, ACP.listeners, ACP.womenListeners, ACP.listsWithWoman].forEach((t, i) => assert.equal(woman[i] + other[i], t));
  near(361 / 2824, 0.128, 5e-4); near(287 / 5931, 0.048, 5e-4); near(889 / 47257, 0.019, 5e-4); S.slice(4).forEach((r) => assert.ok(r[5] < 0.5 * r[6]));
  const m = mount(item('1.8').viz), c = m.C; c.show.value = 'who'; for (const q of ['all', 'woman', 'other']) for (let i = 1; i <= 7; i++) { c.sessions.value = q; c['names on the list'].value = i; m.at(); }
});
