import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../content/agri/ch01c.model.shared.js';
import { GRAIN, YIELDS } from '../content/agri/ch01c.data.shared.js';
import chapter from '../content/agri/ch01-c.js';
import { CARDS } from '../content/agri/ch01c.viz.js';
import syllabus from '../content/agri/syllabus.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
/** Runs a view without a browser; every number given to a stage must be finite. */
function mount(viz){ const controls=[],calls=[];let draw,read,rows=[],shared={};
 const num=(q,k)=>{if(typeof q==='number'&&!Number.isFinite(q))throw new Error(`${k} got ${q}`)};
 const stage=()=>{const real={el:{style:{}},canvas:{style:{},addEventListener(){},getBoundingClientRect:()=>({left:0,top:0})},handles:[],width:600,height:310,clicks:[],onClick(f){this.clicks.push(f)},handle(x,y){const h={x,y,visible:true,set(a,b){h.x=a;h.y=b}};real.handles.push(h);return h},setTitle(t){real.title=t},setView(x,y){[...x,...y].forEach(q=>num(q,'view'));if(!(x[1]>x[0]&&y[1]>y[0]))throw new Error('view '+x+' '+y);real.view=[x,y]},X:x=>x,Y:y=>y,ctx:new Proxy({},{get:(t,k)=>k==='measureText'?(s)=>({width:s.length*7}):()=>{},set:()=>true})};
  return new Proxy(real,{get:(t,k)=>k in t?t[k]:k==='o'||k==='_grid'?undefined:((...a)=>{const f=x=>Array.isArray(x)?x.forEach(f):num(x,String(k));a.forEach(f);calls.push(k)}),set:(t,k,x)=>{t[k]=x;return true}})};
 const stages=[];const add=(label,value,o={})=>{const c={label,value,el:{},...o};controls.push(c);return c};
 const v={color:()=>'x',stage:(o)=>{const s=stage();s.name=o.title;stages.push(s);return s},select:(l,ops,value,o={})=>add(l,value,{options:ops.map(q=>q.value??q),change:o.onChange}),slider:(l,min,max,value,o)=>add(l,value,{min,max,step:o?.step??1,fmt:o?.fmt,change:o?.onChange}),toggle:(l,value)=>add(l,value,{options:[true,false]}),button:(l,f)=>add(l,null,{press:f}),shareState:(k,o)=>{shared[k]=o},legend:r=>{rows=r},render:f=>{draw=f},readout:f=>{read=f},invalidate(){}};
 viz(v);const by=l=>{const c=controls.find(q=>q.label.startsWith(l));if(!c)throw new Error('no '+l);return c};
 return {controls,stages,shared,by,press:l=>by(l).press(),rows:()=>rows,run(o={}){for(const[l,x]of Object.entries(o)){by(l).value=x;by(l).change?.(x)}draw();const s=read();if(!s||/NaN|undefined|Infinity|null|−0(\.0+)?(?![\d.])/.test(s))throw new Error('bad: '+s);return s}}}
const T = (k) => YIELDS[k].kg.map((x) => x / 1000);

test('entries keep the frozen fields of the syllabus', () => {
  const plan = syllabus.chapters.flatMap((c) => c.items ?? c).filter((q) => ['1.8', '1.9', '1.10'].includes(q.num)); assert.equal(plan.length, 3);
  for (const p of plan) { const it = chapter.items.find((q) => q.num === p.num); assert.equal(it.kind, p.kind); assert.equal(it.name, p.name); assert.deepEqual(it.paper, p.paper); for (const d of p.deps) assert.ok(it.deps.includes(d)); for (const r of p.refs) assert.ok(it.refs.includes(r)); }
});

test('1.8: the field agrees with the paper', () => {
  assert.equal(M.REAL.length, 500); near(Math.min(...M.REAL), 2.73); near(Math.max(...M.REAL), 5.16); near(M.mean(M.REAL), 3.945, 0.005); near(M.sd(M.REAL), 0.458, 0.001);
  assert.ok(GRAIN[19].concat(GRAIN.map((r) => r[0])).includes(346));
  const shapes = { 1: [1, 1], 2: [2, 1], 4: [4, 1], 10: [2, 5], 20: [4, 5], 50: [10, 5] }; for (const [n, cv] of M.PRINTED.block) near(M.spread(M.REAL, ...shapes[n]).cv, cv, 0.12);
  near(M.spread(M.REAL, 2, 25).cv, 2.34, 0.01); near(M.alone(11.606, 50), 1.64, 0.01); near(M.likeness(M.REAL, 1, 0), 0.52, 0.005); near(M.likeness(M.REAL, 0, 1), 0.29, 0.005);
  assert.deepEqual([...M.MIXED].sort(), [...M.REAL].sort()); assert.ok(Math.abs(M.likeness(M.MIXED, 1, 0)) < 0.07);
  // the formula of the idea: equal to a direct simulation of plots that share a common part
  const r = 0.4, n = 6, R = M.rng(3), z = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R()), out = []; for (let i = 0; i < 40000; i++) { const c = z() * Math.sqrt(r); let s = 0; for (let j = 0; j < n; j++) s += c + z() * Math.sqrt(1 - r); out.push(s / n); } near(M.sd(out) ** 2, (1 + (n - 1) * r) / n, 0.01);
});

test('1.8: layouts are complete and fair, and give the known false gaps', () => {
  for (const kind of ['together', 'random', 'blocks', 'systematic']) for (let n = 1; n <= 10; n++) for (let s = 1; s < 60; s++) { const p = M.layout(kind, n, M.rng(s)), all = p.flat(); assert.equal(p.length, 5); p.forEach((q) => assert.equal(q.length, n)); assert.equal(new Set(all).size, 5 * n); assert.ok(all.every((x) => Number.isInteger(x) && x >= 0 && x < 500)); }
  const q = (k, n) => { const g = M.falseGaps(M.REAL, k, n); return [M.quantile(g, 0.5), M.quantile(g, 0.95)]; }; near(q('together', 5)[0], 16.3, 0.6); near(q('random', 5)[0], 11.8, 0.4); near(q('blocks', 5)[0], 10.3, 0.4); near(q('random', 1)[0], 26.3, 1);
  const t = M.tileMeans(M.REAL), all = M.everySplit(t), pairs = M.pairSplits(t); near(M.mean(all), 0, 1e-9); near(M.mean(pairs), 0, 1e-9); near(M.lead(t, t.map((_, i) => i < 10)), -M.lead(t, t.map((_, i) => i >= 10)));
  for (const x of [M.lead(t, t.map((_, i) => i % 2 === 0)), M.lead(t, t.map((_, i) => i < 10))]) assert.ok(all.some((y) => Math.abs(x - y) < 1e-9)); const isA = Array(20).fill(false); M.PAIRS.forEach(([x]) => { isA[x] = true; }); assert.ok(M.inPairs(isA)); near(pairs.at(-1), M.lead(t, isA)); assert.equal(new Set(M.PAIRS.flat()).size, 20);
});

test('1.9: fits recover curves made by the same rule, and the numbers of the text', () => {
  const made = (f) => Array.from({ length: 64 }, (_, i) => f(1961 + i)), up = made((t) => 2 + 0.05 * (t - 1961)), flat = made((t) => 2 + 0.05 * (Math.min(t, 1990) - 1961) + 1e-3 * ((t * 7) % 3)), grow = made((t) => 1.5 * 1.02 ** (t - 1961));
  near(M.fit(up, 2024).slope, 0.05, 1e-9); assert.equal(M.fit(flat, 2024).bend, 1990); near(M.fit(grow, 2024).rate, 0.02, 1e-9);
  const w = M.fit(T('wheat'), 2024); near(1000 * w.slope, 40.5, 0.05); near((100 * w.slope) / w.straight(1961), 3.52, 0.01); near((100 * w.slope) / w.straight(2024), 1.09, 0.01);
  const best = (k) => { const y = T(k), f = M.fit(y, 2009); return ['straight', 'growth', 'level'].map((q) => [M.miss(f[q], y, 2010, 2024), q]).sort((a, b) => a[0] - b[0])[0][1]; };
  for (const [k, q] of Object.entries({ india: 'straight', usa: 'straight', wheat: 'straight', france: 'level', britain: 'level', bangladesh: 'growth' })) assert.equal(best(k), q);
  const i10 = M.fit(T('india'), 2010); near(i10.diff, -21.6, 0.1); assert.equal(i10.bend, 2001); near(i10.height, 2.73, 0.005); assert.ok(M.fit(T('india'), 2024).diff > 2); assert.ok(M.fit(T('france'), 1999).diff > 0); near(M.fit(T('france'), 2024).diff, -65.2, 0.1); assert.equal(M.fit(T('france'), 2024).bend, 1996); assert.equal(M.fit(T('rice'), 2024).bend, 2016);
  assert.deepEqual([2016, 2017, 2024].map((t) => T('france')[t - 1961].toFixed(2)), ['5.29', '7.25', '5.97']);
  for (const [k, x] of [['maize', 63], ['rice', 40], ['wheat', 39]]) assert.equal(Math.round(M.more(M.fit(T(k), 2008, 1989).straight, 0)), x); near((1 + M.needed(100, 0) / 100) ** 42, 2, 1e-9); near(M.needed(20, 20), 0, 1e-12);
  const y = T('france'), g = M.guessLine(y, 2009, 8); near(g(2024), 8, 1e-12); near(g(2007), M.mean(y.slice(44, 49)), 1e-12);
});

test('1.10: agreement, trials and the diary', () => {
  assert.deepEqual(M.CODES.includes(CARDS[0].doing) && CARDS.length, 12); assert.ok(CARDS.every((c) => M.CODES.includes(c.doing) && M.CODES.includes(c.deciding))); for (const b of ['qm', 'co', 'aw', 'kp']) assert.equal(CARDS.filter((c) => c.book === b).length, 3);
  const a = ['soil', 'soil', 'seed', 'seed'], k = M.agree(a, ['soil', 'soil', 'seed', 'soil']); near(k.same, 3); near(k.chance, 0.5); near(k.kappa, 0.5); near(M.agree(a, a).kappa, 1); assert.equal(M.agree([null], ['soil']).n, 0); assert.equal(M.agree(['soil'], ['soil']).kappa, null);
  for (const kind of ['pairs', 'anywhere']) for (const n of [2, 5, 40]) for (let s = 1; s < 80; s++) { const p = M.pairPlan(kind, n, M.rng(s)); assert.equal(p.length, n); assert.equal(new Set(p.flat()).size, 2 * n); if (kind === 'pairs') p.forEach(([x, y]) => assert.equal(Math.abs(x - y), 25)); }
  const A = M.noise(M.REAL, 'anywhere', 5), P = M.noise(M.REAL, 'pairs', 5); assert.ok(P.sd < 0.75 * A.sd); near(M.power(P, 0), 0.05, 0.002); assert.ok(M.power(P, 20) > 0.95 && M.power(P, 5) < 0.2);
  near(M.moonTrial(1, false, 0.5, 0).diff, 0.5 * M.HALF); near(M.moonTrial(2, true, 0.5, 3).diff, 3); near(M.moonTrial(3, true, 0.5, 0).diff, (0.5 * M.HALF) / 3);
  for (let r = 5; r <= 95; r += 5) for (let h = 0; h <= 100; h += 10) for (let f = 0; f <= 100; f += 10) { const d = M.diary(r, h, f); assert.equal(d.a + d.b + d.c + d.d, 100); assert.ok(d.a >= 0 && d.b >= 0 && d.c >= 0 && d.d >= 0); }
});

for (const it of chapter.items) test(`${it.num}: the view runs at the ends of every control and stays short`, () => {
  const V = mount(it.viz), sliders = V.controls.filter((c) => c.min !== undefined), selects = V.controls.filter((c) => c.options), start = sliders.map((c) => c.value); let n = 0;
  const go = () => { const s = V.run(); assert.ok(s.length <= 330, `${s.length}: ${s}`); assert.equal(s.split('\n').length, 2 - (s.includes('\n') ? 0 : 1)); n++; }, set = (pick) => sliders.forEach((c, j) => { c.value = pick === 'start' ? start[j] : c[pick]; });
  const some = [{}]; for (const s of selects) for (const o of s.options) for (const base of some.slice(0, s === selects[0] ? 1 : selects[0].options.length + 1)) some.push({ ...base, [selects.indexOf(s)]: o });
  for (const pick of some) { selects.forEach((s, i) => { s.value = pick[i] ?? s.options[0]; }); for (const p of ['start', 'min', 'max']) { set(p); go(); } set('start'); sliders.forEach((c, j) => { for (const x of [c.min, c.max]) { c.value = x; go(); } c.value = start[j]; }); }
  assert.ok(n > 60 && V.rows().length > 1);
});

test('1.8: sentences follow the state, and links survive many presses', () => {
  const V = mount(chapter.items[0].viz); assert.match(V.run({ 'rows joined': 3, 'columns joined': 1 }), /helps less/); assert.match(V.run({ yields: 'mixed' }), /Close to the law/); assert.match(V.run({ 'rows joined': 5, 'columns joined': 2 }), /whole field/);
  V.run({ do: 'two', yields: 'real' }); V.press('A in the west'); assert.match(V.run(), /A leads by \*\*6\.\d%.*no difference/); assert.match(V.run({ 'A is truly': 15 }), /no split at all/);
  for (let i = 0; i < 100; i++) for (const c of V.controls.filter((q) => q.press)) c.press(); for (const s of Object.values(V.shared)) { const d = JSON.parse(JSON.stringify(s.get())); assert.ok(s.validate(d)); s.set(d); assert.deepEqual(s.get(), d); } V.run(); assert.ok(!V.shared['who has which tile'].validate([1, 2]));
  const W = mount(chapter.items[0].viz); W.run({ do: 'two' }); W.shared['who has which tile'].set([...Array(20).fill(1), 0]); assert.match(W.run(), /all the land/);
});

test('1.9: sentences follow the state', () => {
  const V = mount(chapter.items[1].viz); assert.match(V.run(), /forecasts for 2024 from data to 2009/); assert.match(V.run({ series: 'india', 'show the later': true }), /but straight line was closest/);
  assert.match(V.run({ do: 'stop', today: 2010 }), /far ahead.*\n.*bend 2001.*In 2024 the yield was 3\.56; line 3\.69, level 2\.73/); assert.match(V.run({ today: 2024 }), /straight line is \*\*ahead/); assert.match(V.run({ series: 'wheat', today: 2002 }), /could be a pause/);
  assert.match(V.run({ do: 'race' }), /63% higher.*1\.51% in 2008 to 0\.92% in 2050/);
});

test('1.10: sentences follow the state', () => {
  const V = mount(chapter.items[2].viz); assert.match(V.run(), /Nothing is sorted yet/); assert.match(V.run({ do: 'pair' }), /6 of 12/); assert.match(V.run({ 'count as one': 'tr' }), /8 of 12/); V.run({ do: 'sort', card: 1 }); for (let i = 0; i < 12; i++) V.press('seed'); assert.match(V.run(), /12 cards of 12 sorted: 12 seed/); assert.match(V.run({ do: 'pair', sortings: 'ma' }), /2 of 12/);
  V.run({ do: 'test', rule: 'lupin' }); assert.match(V.run({ 'the two plots': 'pairs' }), /10\.0%.*\n.*50%/); assert.match(V.run({ rule: 'moon' }), /7\.4%.*truth is 0%.*\n.*that year/); assert.match(V.run({ 'years of': 2, 'take turns': true }), /0\.0%.*\n.*cancels/); assert.match(V.run({ rule: 'frog' }), /tell nothing/); assert.match(V.run({ 'signs before a dry': 20 }), /up by about 34 points/);
});

test('1.8: the regular pattern has the number of forms told in the text, and every other layout beats single rows', () => {
  const forms = (n) => new Set(Array.from({ length: 6000 }, (_, s) => JSON.stringify(M.layout('systematic', n, M.rng(s + 1))))).size; assert.equal(forms(5), 100); assert.equal(forms(10), 50);
  const q = (k) => { const g = M.falseGaps(M.REAL, k, 5); return [M.quantile(g, 0.5), M.quantile(g, 0.95)]; }, row = q('together'); for (const k of ['random', 'blocks', 'systematic']) q(k).forEach((x, i) => assert.ok(x < row[i]));
});

test('1.8: the words on layouts, rings and the strip follow from the field', () => {
  const q = (k, n) => { const g = M.falseGaps(M.REAL, k, n); return [M.quantile(g, 0.5), M.quantile(g, 0.95)]; };
  for (const k of ['random', 'blocks']) for (let n = 2; n <= 10; n++) q(k, n).forEach((x, i) => assert.ok(x < q(k, n - 1)[i], `${k} ${n}`));
  for (const [k, n] of [['systematic', 8], ['together', 10]]) q(k, n).forEach((x, i) => assert.ok(x > q(k, n - 1)[i]));
  for (const h of [2, 4, 10]) near(M.spread(M.REAL, h, 5).cv, M.PRINTED.block.find(([n]) => n === 5 * h)[1], 0.12);
  near(M.spread(M.REAL, 1, 25).cv, 2.9, 0.05); near(M.alone(11.606, 25), 2.3, 0.05); near(M.spread(M.REAL, 5, 5).cv, 5.6, 0.05);
  const V = mount(chapter.items[0].viz); assert.match(V.run({ 'columns joined': 2 }), /2\.9%.*2\.3%.*\n.*5\.6%.*still above/); assert.match(V.run({ yields: 'mixed' }), /Close to the law/); assert.match(V.run({ yields: 'real', 'columns joined': 0, 'rows joined': 1 }), /helps less/); assert.match(V.run({ do: 'two' }), /Root-mean-square false lead: 2\.5%, in pairs 1\.4%/);
});

test('1.9: the untouched gold point uses only years seen and is not ranked', () => {
  const V = mount(chapter.items[1].viz), g = V.by('your forecast'), own = /your forecast\*\*|largest your forecast/;
  for (const k of Object.keys(YIELDS)) for (const t of [1985, 2009, 2019]) { assert.doesNotMatch(V.run({ series: k, 'last year': t, 'show the later': true }), own); near(g.value, M.mean(T(k).slice(t - 1965, t - 1960)), 0.0501); assert.ok(!V.rows().some((r) => r[1] === 'your forecast')); }
  V.run({ series: 'france', 'last year': 2009 }); assert.match(V.run({ 'your forecast': 14 }), own); V.run({ 'last year': 1985 }); assert.equal(g.value, 14); assert.ok(V.rows().some((r) => r[1] === 'your forecast'));
  assert.doesNotMatch(V.run({ series: 'india' }), own);
});

test('1.9: the growth asked for is named as growth of yield, whatever its sign', () => {
  const V = mount(chapter.items[1].viz); assert.match(V.run({ do: 'race' }), /Yield would have to grow by 1\.66% every year/); assert.match(V.run({ 'more output': 20, 'change of': 40 }), /yield could even fall by 0\.37% every year/); assert.match(V.run({ 'change of': 20 }), /yield could stay as it is/); assert.match(V.run({ 'more output': 100, 'change of': -20 }), /grow by 2\.21%/);
});

test('1.10: the verdict on the signs agrees with the rates that were set', () => {
  const V = mount(chapter.items[2].viz); V.run({ do: 'test', rule: 'frog' }); const [r, h, f] = ['rainy days', 'signs before a rainy', 'signs before a dry'].map(V.by), s = (c) => Array.from({ length: (c.max - c.min) / c.step + 1 }, (_, i) => c.min + i * c.step);
  for (const a of s(r)) for (const b of s(h)) for (const c of s(f)) {
    r.value = a; h.value = b; f.value = c; const t = V.run(); assert.ok(t.length <= 260, t);
    if (b === c) assert.match(t, /tell nothing|tells nothing/); else assert.doesNotMatch(t, /tell nothing/);
    if (/up by/.test(t)) assert.ok(b > c, `${a} ${b} ${c}: ${t}`); if (/down by/.test(t)) assert.ok(b < c, `${a} ${b} ${c}: ${t}`);
    const D = M.diary(a, b, c); if (/up by|down by|almost/.test(t)) assert.ok(D.heard >= 10 && D.quiet >= 10);
  }
});
